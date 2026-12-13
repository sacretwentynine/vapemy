import { orm } from "../../prisma/db.js";

export const userRepo = {
  async upsert(data: {
    telegramId: bigint;
    username: string | null;
    firstName: string | null;
  }) {
    return await orm.User.upsert({
      create: data,
      update: {
        username: data.username,
        firstName: data.firstName,
      },
      conflictOn: { telegramId: data.telegramId },
    });
  },
};
