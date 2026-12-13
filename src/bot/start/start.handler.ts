import { Composer } from "grammy";
import { showRichScreen } from "../../utils/renderScreen.js";
import { mainMenuBanner, pages } from "./start.views.js";
import type { MyContext } from "../../utils/types.js";
import { userRepo } from "./start.repo.js";
import { invalidateUserCache } from "../../utils/getUser.js";

export const startHandler = new Composer<MyContext>();

startHandler.command("start", async (ctx) => {
  if (!ctx.from) return;

  ctx.session.step = "idle";
  ctx.session.lastMessageId = undefined;
  ctx.session.phone = undefined;
  ctx.session.address = undefined;
  ctx.session.newProduct = undefined;

  await userRepo.upsert({
    telegramId: BigInt(ctx.from.id),
    username: ctx.from.username ?? null,
    firstName: ctx.from.first_name ?? null,
  });
  invalidateUserCache(ctx.from.id);

  await showRichScreen(ctx, pages.home, mainMenuBanner);
});

startHandler.callbackQuery("main_menu", async (ctx) => {
  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, pages.home, mainMenuBanner),
  ]);
});
