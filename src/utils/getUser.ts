import type { Context } from "grammy";
import { orm } from "../prisma/db.js";

interface CachedUser {
  id: number;
  telegramId: bigint;
  username: string | null;
  firstName: string | null;
  expiresAt: number;
}

const USER_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_SIZE = 1000;
const userCache = new Map<number, CachedUser>();

export function invalidateUserCache(telegramId: number) {
  userCache.delete(telegramId);
}

export async function getUser(ctx: Context) {
  if (!ctx.from) return;

  const now = Date.now();
  const cachedUser = userCache.get(ctx.from.id);
  if (cachedUser && cachedUser.expiresAt > now) {
    return cachedUser;
  }
  userCache.delete(ctx.from.id);

  const user = await orm.User.where({
    telegramId: BigInt(ctx.from.id),
  }).first();
  if (!user) {
    if (ctx.callbackQuery) {
      await ctx
        .answerCallbackQuery({
          text: "Нажми /start для регистрации",
          show_alert: true,
        })
        .catch(() => {});
    } else {
      await ctx.reply("Нажми /start для регистрации").catch(() => {});
    }
    return;
  }

  if (userCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = userCache.keys().next().value;
    if (oldestKey !== undefined) {
      userCache.delete(oldestKey);
    }
  }
  userCache.set(ctx.from.id, { ...user, expiresAt: now + USER_CACHE_TTL_MS });
  return user;
}
