import { cartRepo } from "../bot/cart/cart.repo.js";

export async function getCartItems(userId: number) {
  return await cartRepo.getCartItems(userId);
}

export async function clearCart(userId: number) {
  return await cartRepo.clearCart(userId);
}
export async function syncCart(userId: number) {
  const items = await cartRepo.getCartItems(userId);
  const validItems: typeof items = [];
  const notices: string[] = [];

  if (items.length === 0) {
    return { validItems, notices, total: 0 };
  }

  const ops: Promise<unknown>[] = [];
  let total = 0;

  for (const item of items) {
    if (item.variant.stock <= 0 || item.variant.isDeleted) {
      ops.push(cartRepo.deleteCartItem_itemId(item.id));
      notices.push(`${item.variant.name} закончился и убран из корзины`);
    } else if (item.quantity > item.variant.stock) {
      ops.push(
        cartRepo.updateQuantity_itemId_quantity_userId(
          item.id,
          item.variant.stock,
        ),
      );
      item.quantity = item.variant.stock;
      notices.push(
        `${item.variant.name}: количество снижено до ${item.variant.stock} шт.`,
      );
      validItems.push(item);
      total += item.variant.price * item.quantity;
    } else {
      validItems.push(item);
      total += item.variant.price * item.quantity;
    }
  }

  if (ops.length > 0) {
    await Promise.all(ops);
  }

  return { validItems, notices, total };
}
export async function addToCart(userId: number, variantId: number) {
  const variant = await cartRepo.findVariant_varId(variantId);

  if (!variant || variant.isDeleted || variant.stock === 0) {
    return { ok: false, text: "Товара нет в наличии", showAlert: true };
  }

  const existingItem = await cartRepo.findCart_userId_varId(userId, variantId);

  if (existingItem) {
    if (existingItem.quantity >= variant.stock) {
      return {
        ok: false,
        text: `На складе осталось всего ${variant.stock} шт.`,
        showAlert: true,
      };
    }

    await cartRepo.updateQuantity_itemId_quantity_userId(
      existingItem.id,
      existingItem.quantity + 1,
    );
  } else {
    await cartRepo.createCartItem_usId_varId_quantity(userId, variant.id, 1);
  }

  return { ok: true, text: "Добавлено в корзину", showAlert: false };
}

export async function changeCartQty(
  userId: number,
  cartItemId: number,
  method: "add" | "sub",
) {
  const cartItem = await cartRepo.cartIncVariant_cartId_userId(
    cartItemId,
    userId,
  );

  if (!cartItem) {
    return {
      ok: false,
      text: "Позиция не найдена",
      showAlert: true,
      shouldRender: true,
    };
  }

  if (method === "add") {
    if (cartItem.quantity >= cartItem.variant.stock) {
      return {
        ok: false,
        text: `Количество на складе: ${cartItem.variant.stock}`,
        showAlert: true,
        shouldRender: false,
      };
    }

    await cartRepo.updateQuantity_itemId_quantity_userId(
      cartItemId,
      cartItem.quantity + 1,
      userId,
    );
  }

  if (method === "sub") {
    if (cartItem.quantity <= 1) {
      await cartRepo.deleteCartItem_itemId(cartItem.id);
    } else {
      await cartRepo.updateQuantity_itemId_quantity_userId(
        cartItemId,
        cartItem.quantity - 1,
        userId,
      );
    }
  }

  return { ok: true, shouldRender: true };
}
