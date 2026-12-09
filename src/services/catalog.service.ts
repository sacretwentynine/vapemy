import { catalogRepo } from "../bot/catalog/catalog.repo.js";
import type { MyContext } from "../utils/types.js";

export async function getCategories() {
  return await catalogRepo.getCategories();
}

export async function getAvialableProd(categoryId: number) {
  const products = await catalogRepo.getProductsByCategory(categoryId);

  const availableProd = products.filter((p) =>
    p.productVariants.some((v) => v.stock > 0 && !v.isDeleted),
  );
  return availableProd;
}

export async function getProdDetails(productId: number) {
  const product = await catalogRepo.getProductWithVariants(productId);

  if (!product) return null;
  const available = product.productVariants.filter(
    (v) => v.stock > 0 && !v.isDeleted,
  );
  return { available, product };
}
