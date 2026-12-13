import { Composer } from "grammy";
import {
  addToCart,
  changeCartQty,
  clearCart,
  syncCart,
} from "../../services/cart.service.js";
import { getUser } from "../../utils/getUser.js";
import { createOrderFromCart } from "../../services/order.service.js";
import type { MyContext } from "../../utils/types.js";
import { validateAddress, validatePhone } from "../../utils/validators.js";
import { editRichById, showRichScreen } from "../../utils/renderScreen.js";
import { mainMenuBanner, pages } from "../start/start.views.js";
import { logger } from "../../utils/logger.js";
import { toAlertText } from "../../utils/errors.js";
import { cartView } from "./cart.views.js";

const confirmingUsers = new Set<number>();

function resetCheckoutSession(ctx: MyContext) {
  ctx.session.step = "idle";
  ctx.session.lastMessageId = undefined;
  ctx.session.phone = undefined;
  ctx.session.address = undefined;
}

async function renderCart(ctx: MyContext, userId: number) {
  const { validItems, notices, total } = await syncCart(userId);

  if (validItems.length === 0) {
    await showRichScreen(ctx, cartView.cart_empty(notices));
    return;
  }

  await showRichScreen(ctx, cartView.cart_list(notices, validItems, total));
}

export const cartHandler = new Composer<MyContext>();

cartHandler.callbackQuery(/^add:(\d+)$/, async (ctx) => {
  if (!ctx.from) return;
  const variantId = Number(ctx.match[1]);

  const user = await getUser(ctx);
  if (!user) return;

  const result = await addToCart(user.id, variantId);
  await ctx.answerCallbackQuery({
    text: result.text,
    show_alert: result.showAlert,
  });
});

cartHandler.callbackQuery("cart", async (ctx) => {
  const user = await getUser(ctx);
  if (!user) return;

  await Promise.all([ctx.answerCallbackQuery(), renderCart(ctx, user.id)]);
});

cartHandler.callbackQuery("noop", async (ctx) => {
  await ctx.answerCallbackQuery();
});

cartHandler.callbackQuery(/^cart_qty:(add|sub):(\d+)$/, async (ctx) => {
  const method = ctx.match[1] as "add" | "sub";
  const cartItemId = Number(ctx.match[2]);

  const user = await getUser(ctx);
  if (!user) return;

  const result = await changeCartQty(user.id, cartItemId, method);
  if (!result.shouldRender) {
    await ctx.answerCallbackQuery(
      result.text
        ? { text: result.text, show_alert: result.showAlert ?? false }
        : undefined,
    );
    return;
  }

  await Promise.all([
    ctx.answerCallbackQuery(
      result.text
        ? { text: result.text, show_alert: result.showAlert ?? false }
        : undefined,
    ),
    renderCart(ctx, user.id),
  ]);
});

cartHandler.callbackQuery("clear_cart", async (ctx) => {
  const user = await getUser(ctx);
  if (!user) return;

  await clearCart(user.id);

  await Promise.all([
    ctx.answerCallbackQuery("Корзина очищена"),
    showRichScreen(ctx, cartView.clear_cart),
  ]);
});

cartHandler.callbackQuery("checkout", async (ctx) => {
  const user = await getUser(ctx);
  if (!user) return;

  const { validItems, notices } = await syncCart(user.id);
  if (validItems.length === 0) {
    await Promise.all([
      ctx.answerCallbackQuery({ text: "Корзина пуста", show_alert: true }),
      showRichScreen(ctx, cartView.cart_empty(notices)),
    ]);
    return;
  }

  ctx.session.step = "phone";
  ctx.session.lastMessageId = ctx.callbackQuery.message?.message_id;

  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, cartView.cart_checkout_phone),
  ]);
});

cartHandler.on("message:text", async (ctx, next) => {
  if (ctx.session.step !== "phone" && ctx.session.step !== "address") {
    return next();
  }

  if (ctx.session.step === "phone") {
    if (!ctx.session.lastMessageId) return;

    try {
      const phone = validatePhone(ctx.message.text);
      if (!phone) {
        await ctx.deleteMessage().catch(() => {});
        await editRichById(
          ctx,
          ctx.chat.id,
          ctx.session.lastMessageId,
          cartView.phone_error,
        );
        return;
      }

      ctx.session.phone = phone;
      await ctx.deleteMessage().catch(() => {});
      ctx.session.step = "address";

      await editRichById(
        ctx,
        ctx.chat.id,
        ctx.session.lastMessageId,
        cartView.cart_checkout_address(ctx.session.phone),
      );
    } catch (error) {
      logger.error('error in cartHandler.on("message:text")', error);
    }
    return;
  }

  if (ctx.session.step === "address") {
    const user = await getUser(ctx);
    if (!user) return;

    if (!ctx.session.phone || !ctx.session.lastMessageId) {
      resetCheckoutSession(ctx);
      await showRichScreen(ctx, pages.home, mainMenuBanner);
      return;
    }

    try {
      const address = validateAddress(ctx.message.text);
      if (!address) {
        await ctx.deleteMessage().catch(() => {});
        await editRichById(
          ctx,
          ctx.chat.id,
          ctx.session.lastMessageId,
          cartView.address_error(ctx.session.phone),
        );
        return;
      }

      ctx.session.address = address;
      await ctx.deleteMessage().catch(() => {});

      const { validItems, notices, total } = await syncCart(user.id);
      if (validItems.length === 0) {
        const msgId = ctx.session.lastMessageId;
        resetCheckoutSession(ctx);
        await editRichById(ctx, ctx.chat.id, msgId, cartView.cart_empty(notices));
        return;
      }

      ctx.session.step = "confirm";
      await editRichById(
        ctx,
        ctx.chat.id,
        ctx.session.lastMessageId,
        cartView.cart_checkout_confirm(
          validItems,
          total,
          ctx.session.phone,
          ctx.session.address,
        ),
      );
    } catch (error) {
      logger.error("error: step address", error);
    }
  }
});

cartHandler.callbackQuery("cancel_order", async (ctx) => {
  const user = await getUser(ctx);
  if (!user) return;

  resetCheckoutSession(ctx);

  await ctx.answerCallbackQuery("Оформление отменено.");
  await showRichScreen(ctx, pages.home, mainMenuBanner);
});

cartHandler.callbackQuery("confirm_order", async (ctx) => {
  const user = await getUser(ctx);
  if (!user) return;

  if (confirmingUsers.has(user.id)) {
    await ctx.answerCallbackQuery("Заказ уже оформляется...").catch(() => {});
    return;
  }

  if (
    ctx.session.step !== "confirm" ||
    !ctx.session.phone ||
    !ctx.session.address
  ) {
    await ctx.answerCallbackQuery({
      text: "Данные устарели\nГлавное меню:",
      show_alert: true,
    });
    await showRichScreen(ctx, pages.home, mainMenuBanner);
    return;
  }

  confirmingUsers.add(user.id);
  try {
    const phone = ctx.session.phone;
    const address = ctx.session.address;

    const { order, items } = await createOrderFromCart(user.id, phone, address);
    resetCheckoutSession(ctx);
    await ctx.answerCallbackQuery("Заказ оформлен!").catch(() => {});

    const tasks: Promise<unknown>[] = [
      showRichScreen(ctx, cartView.cart_receipt(order, items)),
    ];

    if (process.env.ADMIN_ID) {
      tasks.push(
        ctx.api.raw.sendRichMessage({
          chat_id: process.env.ADMIN_ID,
          rich_message: {
            html: cartView.cart_adminMessage(order, items, user),
          },
        }),
      );
    }

    const results = await Promise.allSettled(tasks);
    for (const result of results) {
      if (result.status === "rejected") {
        logger.error("Ошибка отправки сообщения:", result.reason);
      }
    }
  } catch (error) {
    logger.error("error in confirm_order", error);
    await ctx
      .answerCallbackQuery({
        text: toAlertText(error),
        show_alert: true,
      })
      .catch(() => {});
  } finally {
    confirmingUsers.delete(user.id);
  }
});
