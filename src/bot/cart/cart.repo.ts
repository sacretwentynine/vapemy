import { orm } from "../../prisma/db.js";

export const cartRepo = {
  async deleteCartItem_itemId(id: number) {
    await orm.CartItem.where({ id }).deleteAll();
  },
  async updateQuantity_itemId_quantity_userId(
    id: number,
    quantity: number,
    userId?: number,
  ) {
    const where = userId !== undefined ? { id, userId } : { id };
    await orm.CartItem.where(where).update({ quantity });
  },
  async findVariant_varId(id: number) {
    return await orm.ProductVariant.where({ id }).first();
  },
  async findCart_userId_varId(userId: number, varId: number) {
    return await orm.CartItem.where({ userId, variantId: varId }).first();
  },
  async createCartItem_usId_varId_quantity(
    userId: number,
    variantId: number,
    quantity: number,
  ) {
    await orm.CartItem.create({
      userId,
      variantId,
      quantity,
    });
  },
  async cartIncVariant_cartId_userId(cartId: number, userId: number) {
    return await orm.CartItem.include("variant")
      .where({ id: cartId, userId })
      .first();
  },
  async getCartItems(userId: number) {
    return await orm.CartItem.include("variant").where({ userId }).all();
  },
  async clearCart(userId: number) {
    return await orm.CartItem.where({ userId }).deleteAll();
  },
};
