import { db } from "../prisma/db.js";

export async function createOrderFromCart(
  userId: number,
  phone: string,
  address: string,
) {
  return await db.transaction(async (tx) => {
    const t = tx.orm.public;

    const cart = await t.CartItem.include("variant").where({ userId }).all();

    if (cart.length === 0) {
      throw new Error("Корзина пуста");
    }

    let totalPrice = 0;

    for (const item of cart) {
      if (item.variant.stock < item.quantity || item.variant.isDeleted) {
        throw new Error(
          `Недостаточно товара ${item.variant.name}. Реальный остаток: ${item.variant.stock}, Кол-во заданное пользователем: ${item.quantity}`,
        );
      }
      totalPrice += item.variant.price * item.quantity;
    }
    const order = await t.Order.create({
      userId,
      totalPrice,
      phone,
      address,
    });

    for (const item of cart) {
      await t.OrderItem.create({
        orderId: order.id,
        variantId: item.variantId,
        quantity: item.quantity,
        price: item.variant.price,
      });
      await t.ProductVariant.where({
        id: item.variant.id,
      }).update({
        stock: item.variant.stock - item.quantity,
      });
    }
    await t.CartItem.where({
      userId: userId,
    }).deleteAll();
    return {
      order,
      items: cart,
    };
  });
}

export async function confirmOrder(orderId: number) {
  const order = await db.orm.public.Order.include("user")
    .where({
      id: orderId,
    })
    .first();
  if (!order) {
    throw new Error("Заявка не найдена");
  }
  if (order.status !== "NEW") {
    throw new Error(
      "Нельзя подтвердить уже отменённый или повторно подтверждённый заказ",
    );
  }
  await db.orm.public.Order.where({ id: orderId }).update({
    status: "CONFIRMED",
  });
  return order;
}

export async function cancelOrder(orderId: number) {
  return await db.transaction(async (tx) => {
    const t = tx.orm.public;
    const order = await t.Order.include("user")
      .include("items")
      .where({
        id: orderId,
      })
      .first();
    if (!order) {
      throw new Error("Заявка не найдена");
    }
    if (order.status === "CANCELLED") {
      throw new Error("Заявка уже отменена");
    }
    await t.Order.where({ id: orderId }).update({
      status: "CANCELLED",
    });

    for (const i of order.items) {
      const prodVar = await t.ProductVariant.where({
        id: i.variantId,
      }).first();
      if (prodVar) {
        await t.ProductVariant.where({ id: i.variantId }).update({
          stock: prodVar.stock + i.quantity,
        });
      }
    }
    return order;
  });
}

export async function getUserOrders(userId: number) {
  const orders = await db.orm.public.Order.where({
    userId,
  })
    .orderBy((o) => o.createdAt.desc())
    .limit(10)
    .all();

  return orders;
}

export async function getOrderDetails(orderId: number, userId: number) {
  return await db.orm.public.Order.include("items", (i) => i.include("variant"))
    .where({
      userId,
      id: orderId,
    })
    .first();
}
