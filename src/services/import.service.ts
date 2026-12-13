import { db } from "../prisma/db.js";

function parseCsvLine(line: string, delimiter = ";"): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export async function importCatalogFromCsv(csvText: string) {
  const lines = csvText
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "")
    .slice(1);

  return await db.transaction(
    async (tx) => {
      const t = tx.orm.public;

      const [existingCategories, existingProducts, existingVariants] =
        await Promise.all([
          t.Category.all(),
          t.Product.all(),
          t.ProductVariant.all(),
        ]);

      const categoryCache = new Map<string, number>(
        existingCategories.map((c) => [c.name, c.id]),
      );
      const productCache = new Map<string, number>(
        existingProducts.map((p) => [`${p.categoryId}:${p.name}`, p.id]),
      );
      const variantCache = new Map<string, number>(
        existingVariants.map((v) => [`${v.productId}:${v.name}`, v.id]),
      );

      let created = 0;
      let updated = 0;

      for (const line of lines) {
        const [
          categoryName,
          productName,
          description,
          imageUrl,
          variantName,
          priceRaw,
          stockRaw,
        ] = parseCsvLine(line);

        const price = Number(priceRaw);
        const stock = Number(stockRaw);

        if (
          !categoryName ||
          !productName ||
          !variantName ||
          !Number.isInteger(price) ||
          price <= 0 ||
          !Number.isInteger(stock) ||
          stock < 0
        ) {
          continue;
        }

        let categoryId = categoryCache.get(categoryName);
        if (categoryId === undefined) {
          const cat = await t.Category.create({ name: categoryName });
          categoryId = cat.id;
          categoryCache.set(categoryName, categoryId);
        }

        const productKey = `${categoryId}:${productName}`;
        let productId = productCache.get(productKey);
        if (productId === undefined) {
          const prod = await t.Product.create({
            name: productName,
            categoryId,
            description: description || null,
            imageUrl: imageUrl || null,
          });
          productId = prod.id;
          productCache.set(productKey, productId);
        }

        const variantKey = `${productId}:${variantName}`;
        const variantId = variantCache.get(variantKey);

        if (variantId === undefined) {
          const variant = await t.ProductVariant.create({
            name: variantName,
            price,
            stock,
            productId,
          });
          variantCache.set(variantKey, variant.id);
          created++;
        } else {
          await t.ProductVariant.where({ id: variantId }).update({
            price,
            stock,
            isDeleted: false,
          });
          updated++;
        }
      }

      return { created, updated };
    },
    { timeout: 30_000 },
  );
}
