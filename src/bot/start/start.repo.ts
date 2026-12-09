import { orm } from "../../prisma/db.js";

export const userRepo = {
  async findByTelegramId(telegramId: bigint) {
    return await orm.User.whereUnique({ telegramId }).first();
  },

  async create(data: {
    telegramId: bigint;
    username: string | null;
    firstName: string | null;
  }) {
    return await orm.User.create(data);
  },
};
