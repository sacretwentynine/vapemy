import { Composer } from "grammy";
import { showRichScreen } from "../../utils/renderScreen.js";
import { mainMenuBanner, pages } from "./start.views.js";
import type { MyContext } from "../../utils/types.js";
import { userRepo } from "./start.repo.js";

export const startHandler = new Composer<MyContext>();

startHandler.command("start", async (ctx) => {
  if (!ctx.from) return;

  const telegramId = BigInt(ctx.from.id);
  const user = await userRepo.findByTelegramId(telegramId);

  if (!user) {
    await userRepo.create({
      telegramId,
      username: ctx.from.username ?? null,
      firstName: ctx.from.first_name ?? null,
    });
  }

  await showRichScreen(ctx, pages.home, mainMenuBanner);
});

startHandler.callbackQuery("main_menu", async (ctx) => {
  await Promise.all([
    ctx.answerCallbackQuery(),
    showRichScreen(ctx, pages.home, mainMenuBanner),
  ]);
});
