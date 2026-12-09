import { adminRepo } from "../bot/admin/admin.repo.js";

export async function getAdminCategories() {
  return await adminRepo.getCategories();
}

export async function getActiveVariants() {
  return await adminRepo.getActiveVariants();
}

export async function getActiveVariantDetails(variantId: number) {
  const variant = await adminRepo.findVariantWithProduct(variantId);
  if (!variant || variant.isDeleted) {
    return null;
  }
  return variant;
}

export async function addProductVariant(data: {
  categoryId: number;
  productName: string;
  variantName: string;
  price: number;
  stock: number;
}) {
  const { categoryId, productName, variantName, price, stock } = data;

  let product = await adminRepo.findProduct(categoryId, productName);
  if (!product) {
    product = await adminRepo.createProduct(categoryId, productName);
  }

  let finalStock = stock;
  const variant = await adminRepo.findVariantByNameAndProduct(
    variantName,
    product.id,
  );

  if (!variant) {
    await adminRepo.createVariant({
      name: variantName,
      stock,
      price,
      productId: product.id,
    });
  } else {
    finalStock = variant.stock + stock;
    await adminRepo.updateVariantByNameAndProduct(variantName, product.id, {
      stock: finalStock,
      isDeleted: false,
      price,
    });
  }

  return finalStock;
}

export async function deleteVariant(variantId: number) {
  const inOrder = await adminRepo.isVariantInOrder(variantId);

  if (inOrder) {
    await adminRepo.softDeleteVariant(variantId);
    await adminRepo.deleteCartItemsByVariant(variantId);
    const variants = await adminRepo.getActiveVariants();
    return { softDeleted: true, variants };
  }

  await adminRepo.deleteCartItemsByVariant(variantId);
  await adminRepo.hardDeleteVariant(variantId);
  const variants = await adminRepo.getActiveVariants();
  return { softDeleted: false, variants };
}

export async function adjustVariantStock(
  variantId: number,
  method: "add" | "sub",
) {
  const v = await adminRepo.findVariantWithProduct(variantId);

  if (!v || v.isDeleted) {
    return { ok: false as const, message: "Вариант не найден" };
  }

  if (method === "sub" && v.stock === 0) {
    return { ok: false as const, message: "Текущее количество товара уже 0" };
  }

  const newStock = method === "add" ? v.stock + 1 : v.stock - 1;
  await adminRepo.updateVariantStock(variantId, newStock);

  return { ok: true as const, variant: { ...v, stock: newStock } };
}
