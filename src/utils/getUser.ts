import type { Context } from "grammy";
import { orm } from "../prisma/db.js";

interface CachedUser {
  id: number;
  telegramId: bigint;
  username: string | null;
  firstName: string | null;
}

const userCache = new Map<number, CachedUser>();

export async function getUser(ctx: Context) {
  if (!ctx.from) return;
  const cachedUser = userCache.get(ctx.from.id);
  if (!cachedUser) {
    const user = await orm.User.where({
      telegramId: BigInt(ctx.from.id),
    }).first();
    if (!user) {
      await ctx.answerCallbackQuery({
        text: "Нажми /start для регистрации",
        show_alert: true, // модалка с кнопкой подтверждения})
      });
      return;
    }
    userCache.set(ctx.from.id, user);
    return user;
  }
  if (cachedUser) {
    return cachedUser;
  }
}
