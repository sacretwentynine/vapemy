import { orm } from "../../prisma/db.js";

export const adminRepo = {
  async getCategories() {
    return await orm.Category.all();
  },

  async findProduct(categoryId: number, name: string) {
    return await orm.Product.where({ categoryId, name }).first();
  },

  async createProduct(categoryId: number, name: string) {
    return await orm.Product.create({ categoryId, name });
  },

  async findVariantByNameAndProduct(name: string, productId: number) {
    return await orm.ProductVariant.where({ name, productId }).first();
  },

  async createVariant(data: {
    name: string;
    stock: number;
    price: number;
    productId: number;
  }) {
    return await orm.ProductVariant.create(data);
  },

  async updateVariantByNameAndProduct(
    name: string,
    productId: number,
    data: { stock: number; isDeleted: boolean; price: number },
  ) {
    await orm.ProductVariant.where({ name, productId }).update(data);
  },

  async getActiveVariants() {
    return await orm.ProductVariant.include("product")
      .where({ isDeleted: false })
      .all();
  },

  async findVariantWithProduct(id: number) {
    return await orm.ProductVariant.include("product").where({ id }).first();
  },

  async isVariantInOrder(variantId: number) {
    return await orm.OrderItem.where({ variantId }).first();
  },

  async softDeleteVariant(id: number) {
    await orm.ProductVariant.where({ id }).update({
      stock: 0,
      isDeleted: true,
    });
  },

  async deleteCartItemsByVariant(variantId: number) {
    await orm.CartItem.where({ variantId }).deleteAll();
  },

  async hardDeleteVariant(id: number) {
    await orm.ProductVariant.where({ id }).deleteAll();
  },

  async updateVariantStock(id: number, stock: number) {
    await orm.ProductVariant.where({ id }).update({ stock });
  },
};
