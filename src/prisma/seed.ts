import { db } from "./db.js";

async function main() {
  const existing = await db.orm.public.Category.all();
  if (existing.length > 0) {
    console.log("база уже заполнена");
    return;
  }

  const liquids = await db.orm.public.Category.create({
    name: "Жидкости",
  });

  const husky = await db.orm.public.Product.create({
    name: "Husky Double Ice",
    description: "Легендарная линейка с двойным холодком, 30 мл",
    categoryId: liquids.id,
  });
  await db.orm.public.ProductVariant.create({
    name: "Арбуз-Мята 20mg",
    price: 3500,
    stock: 2,
    productId: husky.id,
  });

  await db.orm.public.ProductVariant.create({
    name: "Темная вишня 50mg",
    price: 3800,
    stock: 1,
    productId: husky.id,
  });

  const pods = await db.orm.public.Category.create({
    name: "Под-системы",
  });

  const geekvape = await db.orm.public.Product.create({
    name: "Geekvape",
    description: "оригинальные модели",
    categoryId: pods.id,
  });
  await db.orm.public.ProductVariant.create({
    name: "Geekvape Aegis Hero",
    price: 16500,
    stock: 1,
    productId: geekvape.id,
  });

  await db.orm.public.ProductVariant.create({
    name: "Geekvape H45 (Aegis Hero 2)",
    price: 19800,
    stock: 1,
    productId: geekvape.id,
  });
}

main()
  .then(() => console.log("готово!"))
  .catch((err) => console.error(err))
  .finally(() => db.close());
