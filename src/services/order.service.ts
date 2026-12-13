import { db } from "../prisma/db.js";

export async function createOrderFromCart(
  userId: number,
  phone: string,
  address: string,
) {
  return await db.transaction(async (tx) => {
    const t = tx.orm.public;

    const cartRows = await t.CartItem.where({ userId })
      .orderBy((c) => c.id.asc())
      .forUpdate()
      .all();

    if (cartRows.length === 0) {
      throw new Error("Корзина пуста");
    }

    const variantIds = [...new Set(cartRows.map((c) => c.variantId))].sort(
      (a, b) => a - b,
    );
    const lockedVariants = await t.ProductVariant.where((v) =>
      v.id.in(variantIds),
    )
      .orderBy((v) => v.id.asc())
      .forUpdate()
      .all();

    const variantMap = new Map(lockedVariants.map((v) => [v.id, v]));

    let totalPrice = 0;
    const items = cartRows.map((item) => {
      const variant = variantMap.get(item.variantId);
      if (!variant) {
        throw new Error("Товар не найден");
      }
      if (variant.isDeleted || variant.stock < item.quantity) {
        throw new Error(
          `Недостаточно товара ${variant.name}. Реальный остаток: ${variant.stock}, в корзине: ${item.quantity}`,
        );
      }
      totalPrice += variant.price * item.quantity;
      return { ...item, variant };
    });

    const order = await t.Order.create({
      userId,
      totalPrice,
      phone,
      address,
    });

    for (const item of items) {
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
      userId,
    }).deleteAll();
    return {
      order,
      items,
    };
  });
}

export async function confirmOrder(orderId: number) {
  return await db.transaction(async (tx) => {
    const t = tx.orm.public;
    const order = await t.Order.where({ id: orderId }).forUpdate().first();
    if (!order) {
      throw new Error("Заявка не найдена");
    }
    if (order.status !== "NEW") {
      throw new Error(
        "Нельзя подтвердить уже отменённый или повторно подтверждённый заказ",
      );
    }
    await t.Order.where({ id: orderId }).update({
      status: "CONFIRMED",
    });
    const user = await t.User.where({ id: order.userId }).first();
    if (!user) {
      throw new Error("Пользователь заказа не найден");
    }
    return { ...order, status: "CONFIRMED", user };
  });
}

export async function cancelOrder(orderId: number) {
  return await db.transaction(async (tx) => {
    const t = tx.orm.public;
    const order = await t.Order.where({ id: orderId }).forUpdate().first();
    if (!order) {
      throw new Error("Заявка не найдена");
    }
    if (order.status === "CANCELLED") {
      throw new Error("Заявка уже отменена");
    }
    await t.Order.where({ id: orderId }).update({
      status: "CANCELLED",
    });

    const orderItems = await t.OrderItem.where({ orderId }).all();
    const restoreQtyByVariant = new Map<number, number>();
    for (const item of orderItems) {
      restoreQtyByVariant.set(
        item.variantId,
        (restoreQtyByVariant.get(item.variantId) ?? 0) + item.quantity,
      );
    }

    const variantIds = [...restoreQtyByVariant.keys()].sort((a, b) => a - b);
    if (variantIds.length > 0) {
      const lockedVariants = await t.ProductVariant.where((v) =>
        v.id.in(variantIds),
      )
        .orderBy((v) => v.id.asc())
        .forUpdate()
        .all();

      for (const variant of lockedVariants) {
        const qty = restoreQtyByVariant.get(variant.id) ?? 0;
        if (qty > 0) {
          await t.ProductVariant.where({ id: variant.id }).update({
            stock: variant.stock + qty,
          });
        }
      }
    }

    const user = await t.User.where({ id: order.userId }).first();
    if (!user) {
      throw new Error("Пользователь заказа не найден");
    }
    return { ...order, status: "CANCELLED", user };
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
