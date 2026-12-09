import {
  getOrderDetails,
  getUserOrders,
} from "../../services/order.service.js";
import { getUser } from "../../utils/getUser.js";
import { Composer } from "grammy";
import type { MyContext } from "../../utils/types.js";
import { showRichScreen } from "../../utils/renderScreen.js";
import { ordersView } from "./orders.views.js";

export const orderHandler = new Composer<MyContext>();

orderHandler.callbackQuery("my_orders", async (ctx) => {
  const user = await getUser(ctx);
  if (!user) return;
  const orders = await getUserOrders(user.id);

  if (orders.length === 0) {
    await Promise.all([
      ctx.answerCallbackQuery(),
      showRichScreen(ctx, ordersView.empty),
    ]);
    return;
  }

  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, ordersView.list(orders)),
  ]);
});

orderHandler.callbackQuery(/^my_order:(\d+)$/, async (ctx) => {
  const user = await getUser(ctx);
  if (!user) return;
  const orderId = Number(ctx.match[1]);

  const orderDetails = await getOrderDetails(orderId, user.id);
  if (!orderDetails) {
    await ctx.answerCallbackQuery({
      text: "ошибка детали заказа не найдены",
      show_alert: true,
    });
    return;
  }

  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, ordersView.details(orderDetails)),
  ]);
});
