import { Composer } from "grammy";
import type { MyContext } from "../../utils/types.js";
import { cancelOrder, confirmOrder } from "../../services/order.service.js";
import { adminMenuHtml } from "../../utils/keyboards.js";
import { editRichById, showRichScreen } from "../../utils/renderScreen.js";
import { importCatalogFromCsv } from "../../services/import.service.js";
import { logger } from "../../utils/logger.js";
import { toAlertText } from "../../utils/errors.js";
import { adminView } from "./admin.views.js";
import {
  addProductVariant,
  adjustVariantStock,
  deleteVariant,
  getActiveVariantDetails,
  getActiveVariants,
  getAdminCategories,
} from "../../services/admin.service.js";

export const adminHandler = new Composer<MyContext>();

adminHandler.use(async (ctx, next) => {
  if (String(ctx.from?.id) !== process.env.ADMIN_ID) {
    if (ctx.callbackQuery) {
      await ctx.answerCallbackQuery().catch(() => {});
    }
    return;
  }
  await next();
});

adminHandler.command("admin", async (ctx) => {
  await showRichScreen(ctx, adminMenuHtml);
});

adminHandler.callbackQuery(/^admin_confirm:(\d+)$/, async (ctx) => {
  const orderId = Number(ctx.match[1]);
  try {
    const order = await confirmOrder(orderId);
    await Promise.all([
      ctx.answerCallbackQuery(),
      showRichScreen(ctx, adminView.orderConfirmedAdmin(order.id)),
    ]);

    try {
      await ctx.api.raw.sendRichMessage({
        chat_id: Number(order.user.telegramId),
        rich_message: { html: adminView.orderConfirmedUser(order.id) },
      });
    } catch (error) {
      logger.error("Ошибка уведомления клиента о подтверждении", error);
    }
  } catch (error) {
    logger.error("Ошибка подтверждения заказа", error);
    await ctx
      .answerCallbackQuery({
        text: toAlertText(error, "Ошибка: "),
        show_alert: true,
      })
      .catch(() => {});
  }
});

adminHandler.callbackQuery(/^admin_cancel:(\d+)$/, async (ctx) => {
  const orderId = Number(ctx.match[1]);
  try {
    const order = await cancelOrder(orderId);
    await Promise.all([
      ctx.answerCallbackQuery(),
      showRichScreen(ctx, adminView.orderCancelledAdmin(order.id)),
    ]);

    try {
      await ctx.api.raw.sendRichMessage({
        chat_id: Number(order.user.telegramId),
        rich_message: { html: adminView.orderCancelledUser(order.id) },
      });
    } catch (error) {
      logger.error("Ошибка уведомления клиента об отмене", error);
    }
  } catch (error) {
    logger.error("Ошибка отмены заказа", error);
    await ctx
      .answerCallbackQuery({
        text: toAlertText(error, "Ошибка: "),
        show_alert: true,
      })
      .catch(() => {});
  }
});

adminHandler.callbackQuery("admin_menu", async (ctx) => {
  ctx.session.step = "idle";
  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, adminMenuHtml),
  ]);
});

adminHandler.callbackQuery("admin_add_product", async (ctx) => {
  const [, categories] = await Promise.all([
    ctx.answerCallbackQuery(),
    getAdminCategories(),
  ]);

  await showRichScreen(ctx, adminView.addSelectCategory(categories));
});

adminHandler.callbackQuery(/^admin_add_cat:(\d+)$/, async (ctx) => {
  const categoryId = Number(ctx.match[1]);
  ctx.session.newProduct = { categoryId };
  ctx.session.lastMessageId = ctx.callbackQuery.message?.message_id;
  ctx.session.step = "admin_prod";

  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, adminView.addAskProduct),
  ]);
});

adminHandler.callbackQuery("admin_cancel_add", async (ctx) => {
  ctx.session.step = "idle";
  ctx.session.newProduct = undefined;
  ctx.session.lastMessageId = undefined;

  await Promise.all([
    ctx.answerCallbackQuery("Отменено!"),
    showRichScreen(ctx, adminMenuHtml),
  ]);
});

adminHandler.on("message:text", async (ctx, next) => {
  if (!ctx.session.step.startsWith("admin_")) {
    return next();
  }

  if (ctx.session.step === "admin_prod") {
    if (!ctx.session.newProduct || !ctx.session.lastMessageId) return;
    try {
      ctx.session.newProduct.productName = ctx.message.text.trim();
      await ctx.deleteMessage();
      ctx.session.step = "admin_var";
      await editRichById(
        ctx,
        ctx.chat.id,
        ctx.session.lastMessageId,
        adminView.addAskVariant(ctx.session.newProduct.productName),
      );
    } catch (error) {
      logger.error("Ошибка на шаге admin_prod", error);
    }
    return;
  }

  if (ctx.session.step === "admin_var") {
    try {
      if (!ctx.session.newProduct || !ctx.session.lastMessageId) return;
      ctx.session.newProduct.variantName = ctx.message.text.trim();
      ctx.session.step = "admin_price";
      await ctx.deleteMessage();
      await editRichById(
        ctx,
        ctx.chat.id,
        ctx.session.lastMessageId,
        adminView.addAskPrice(
          ctx.session.newProduct.productName,
          ctx.session.newProduct.variantName,
        ),
      );
    } catch (error) {
      logger.error("Ошибка на шаге admin_var", error);
    }
    return;
  }

  if (ctx.session.step === "admin_price") {
    try {
      if (!ctx.session.newProduct || !ctx.session.lastMessageId) return;
      const price = Number(ctx.message.text.trim());
      if (!Number.isInteger(price) || price <= 0) {
        await ctx.deleteMessage();
        await editRichById(
          ctx,
          ctx.chat.id,
          ctx.session.lastMessageId,
          adminView.addPriceError,
        );
        return;
      }

      ctx.session.newProduct.price = price;
      ctx.session.step = "admin_stock";
      await ctx.deleteMessage();
      await editRichById(
        ctx,
        ctx.chat.id,
        ctx.session.lastMessageId,
        adminView.addAskStock(
          ctx.session.newProduct.productName,
          ctx.session.newProduct.variantName,
          ctx.session.newProduct.price,
        ),
      );
    } catch (error) {
      logger.error("Ошибка на шаге admin_price", error);
    }
    return;
  }

  if (ctx.session.step === "admin_stock") {
    try {
      if (!ctx.session.newProduct || !ctx.session.lastMessageId) return;
      const stock = Number(ctx.message.text.trim());
      if (!Number.isInteger(stock) || stock <= 0) {
        await ctx.deleteMessage();
        await editRichById(
          ctx,
          ctx.chat.id,
          ctx.session.lastMessageId,
          adminView.addStockError,
        );
        return;
      }

      const { categoryId, productName, variantName, price } =
        ctx.session.newProduct;
      if (
        categoryId === undefined ||
        !productName ||
        !variantName ||
        price === undefined
      ) {
        return;
      }

      const finalStock = await addProductVariant({
        categoryId,
        productName,
        variantName,
        price,
        stock,
      });

      await ctx.deleteMessage();
      await editRichById(
        ctx,
        ctx.chat.id,
        ctx.session.lastMessageId,
        adminView.addSuccess(productName, variantName, price, finalStock),
      );

      ctx.session.newProduct = undefined;
      ctx.session.lastMessageId = undefined;
      ctx.session.step = "idle";
    } catch (error) {
      logger.error("Ошибка на шаге admin_stock", error);
    }
  }
});

adminHandler.callbackQuery("admin_stock", async (ctx) => {
  const [, variants] = await Promise.all([
    ctx.answerCallbackQuery(),
    getActiveVariants(),
  ]);

  await showRichScreen(ctx, adminView.stockList(variants));
});

adminHandler.callbackQuery(/^admin_stock:page:(\d+)$/, async (ctx) => {
  const page = Number(ctx.match[1]);
  const [, variants] = await Promise.all([
    ctx.answerCallbackQuery(),
    getActiveVariants(),
  ]);

  await showRichScreen(ctx, adminView.stockList(variants, page));
});

adminHandler.callbackQuery(/^admin_var:(\d+)$/, async (ctx) => {
  const variantId = Number(ctx.match[1]);
  const variant = await getActiveVariantDetails(variantId);

  if (!variant) {
    await ctx.answerCallbackQuery({
      text: "Вариант не найден",
      show_alert: true,
    });
    return;
  }

  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, adminView.variantDetails(variant)),
  ]);
});

adminHandler.callbackQuery(/^admin_var_del:(\d+)$/, async (ctx) => {
  const varId = Number(ctx.match[1]);
  const { softDeleted, variants } = await deleteVariant(varId);

  if (softDeleted) {
    await Promise.all([
      ctx.answerCallbackQuery({
        text: "Товар есть в заказах — остаток обнулён (скрыт из каталога)",
        show_alert: true,
      }),
      showRichScreen(ctx, adminView.stockList(variants)),
    ]);
    return;
  }

  await Promise.all([
    ctx.answerCallbackQuery("Вариант Удален"),
    showRichScreen(ctx, adminView.stockList(variants)),
  ]);
});

adminHandler.callbackQuery(/^admin_stock:(add|sub):(\d+)$/, async (ctx) => {
  const method = ctx.match[1] as "add" | "sub";
  const variantId = Number(ctx.match[2]);
  const result = await adjustVariantStock(variantId, method);

  if (!result.ok) {
    await ctx.answerCallbackQuery({
      text: result.message,
      show_alert: true,
    });
    return;
  }

  await Promise.all([
    ctx.answerCallbackQuery(
      `Успешно! Текущее количество: ${result.variant.stock}`,
    ),
    showRichScreen(ctx, adminView.variantDetails(result.variant)),
  ]);
});

adminHandler.callbackQuery("admin_import", async (ctx) => {
  ctx.session.step = "admin_import";
  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, adminView.importPrompt),
  ]);
});

adminHandler.on("message:document", async (ctx, next) => {
  if (ctx.session.step !== "admin_import") return next();

  if (!ctx.message.document.file_name?.toLowerCase().endsWith(".csv")) {
    await showRichScreen(ctx, adminView.importNeedCsv);
    return;
  }

  try {
    const file = await ctx.getFile();
    if (!file.file_path) {
      throw new Error("Telegram не вернул путь к файлу");
    }
    const res = await fetch(
      `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${file.file_path}`,
    );
    if (!res.ok) {
      throw new Error(`Не удалось скачать файл (HTTP ${res.status})`);
    }
    const csvText = await res.text();

    const { created, updated } = await importCatalogFromCsv(csvText);
    ctx.session.step = "idle";
    await showRichScreen(ctx, adminView.importSuccess(created, updated));
  } catch (error) {
    logger.error("Ошибка импорта CSV", error);
    await showRichScreen(ctx, adminView.importError(error));
  }
});
