import { orm } from "../prisma/db.js";

export async function importCatalogFromCsv(csvText: string) {
  const str = csvText
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "")
    .slice(1);
  const categoryCache = new Map<string, number>();
  const productCache = new Map<string, number>();
  let created = 0;
  let updated = 0;
  for (const s of str) {
    const raw = s.split(";");

    const [
      categoryName,
      productName,
      description,
      imageUrl,
      variantName,
      priceRaw,
      stockRaw,
    ] = raw.map((col) => col.trim());

    const price = Number(priceRaw);
    const stock = Number(stockRaw);

    if (
      Number.isNaN(price) ||
      Number.isNaN(stock) ||
      !categoryName ||
      !productName ||
      !variantName
    ) {
      continue;
    }
    let categoryId = categoryCache.get(categoryName);
    if (!categoryId) {
      let cat = await orm.Category.where({ name: categoryName }).first();
      if (!cat) {
        cat = await orm.Category.create({
          name: categoryName,
        });
      }
      categoryId = cat.id;
      categoryCache.set(categoryName, categoryId);
    }
    const productKey = `${categoryId}:${productName}`;
    let productId = productCache.get(productKey);
    if (!productId) {
      let prod = await orm.Product.where({
        name: productName,
        categoryId,
      }).first();
      if (!prod) {
        prod = await orm.Product.create({
          name: productName,
          categoryId,
          description: description || null,
          imageUrl: imageUrl || null,
        });
      }
      productId = prod.id;
      productCache.set(productKey, productId);
    }

    let variant = await orm.ProductVariant.where({
      name: variantName,
      productId,
    }).first();

    if (!variant) {
      variant = await orm.ProductVariant.create({
        name: variantName,
        price,
        stock,
        productId,
      });
      created++;
    } else {
      await orm.ProductVariant.where({
        id: variant.id,
      }).update({ price, stock });
      updated++;
    }
  }
  return { created, updated };
}
