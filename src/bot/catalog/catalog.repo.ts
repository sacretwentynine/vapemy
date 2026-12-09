import { orm } from "../../prisma/db.js";

export const catalogRepo = {
  async getCategories() {
    return await orm.Category.all();
  },

  async getProductsByCategory(categoryId: number) {
    return await orm.Product.include("productVariants")
      .where({ categoryId })
      .all();
  },

  async getProductWithVariants(productId: number) {
    return await orm.Product.include("productVariants")
      .whereUnique({ id: productId })
      .first();
  },
};
