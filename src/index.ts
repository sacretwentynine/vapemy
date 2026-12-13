import { Bot, session } from "grammy";
import http from "node:http";
import "dotenv/config";
import type { MyContext, SessionData } from "./utils/types.js";
import { startHandler } from "./bot/start/start.handler.js";
import { catalogHandler } from "./bot/catalog/catalog.handler.js";
import { cartHandler } from "./bot/cart/cart.handler.js";
import { adminHandler } from "./bot/admin/admin.handler.js";
import { orderHandler } from "./bot/orders/orders.handler.js";
import { db, orm } from "./prisma/db.js";
import { logger } from "./utils/logger.js";

const port = Number(process.env.PORT) || 3000;
const server = http
  .createServer((_req, res) => {
    res.writeHead(200);
    res.end("OK");
  })
  .listen(port, () => {
    logger.info(`Health-check server listening on port ${port}`);
  });

const token = process.env.BOT_TOKEN;
if (!token) {
  throw new Error("BOT_TOKEN не задан в .env");
}
const bot = new Bot<MyContext>(token);

bot.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const elapsed = Date.now() - start;
  if (elapsed > 1500) {
    logger.warn("Slow update", { elapsedMs: elapsed, updateId: ctx.update.update_id });
  }
});
bot.use(session({ initial: (): SessionData => ({ step: "idle" }) }));

bot.use(orderHandler);
bot.use(startHandler);
bot.use(catalogHandler);
bot.use(cartHandler);
bot.use(adminHandler);

bot.catch(async (err) => {
  logger.error("Unhandled bot error", err.error, {
    userId: err.ctx.from?.id,
    updateId: err.ctx.update.update_id,
  });

  if (err.ctx.callbackQuery) {
    await err.ctx
      .answerCallbackQuery({
        text: "Что-то пошло не так, попробуй позже",
        show_alert: true,
      })
      .catch(() => {});
  } else {
    await err.ctx.reply("Что-то пошло не так, попробуй позже").catch(() => {});
  }
});

bot.start({
  onStart: async (botInfo) => {
    await bot.api.setMyCommands([{ command: "start", description: "Начать" }]);
    if (process.env.ADMIN_ID) {
      await bot.api.setMyCommands(
        [
          { command: "admin", description: "Админ панель" },
          { command: "start", description: "Начать" },
        ],
        { scope: { type: "chat", chat_id: Number(process.env.ADMIN_ID) } },
      );
    }
    await orm.Category.all();
    logger.info(`Бот @${botInfo.username} запущен!`);
  },
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection", reason);
});

process.on("uncaughtException", (err) => {
  logger.error("Uncaught Exception", err);
});

async function shutdown(signal: string) {
  logger.info(`Received ${signal}, shutting down...`);
  await bot.stop();
  await db.close().catch((err) => logger.error("DB close error", err));
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
