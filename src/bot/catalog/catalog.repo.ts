import { orm } from "../../prisma/db.js";

export const catalogRepo = {
  async getCategories() {
    return await orm.Category.all();
  },

  async getProductsByCategory(categoryId: number) {
    return await orm.Product.include("productVariants", (v) =>
      v.where((pv) => pv.stock.gt(0)).where({ isDeleted: false }),
    )
      .where({ categoryId })
      .all();
  },

  async getProductWithVariants(productId: number) {
    return await orm.Product.include("productVariants", (v) =>
      v.where((pv) => pv.stock.gt(0)).where({ isDeleted: false }),
    )
      .whereUnique({ id: productId })
      .first();
  },
};
