import { icons } from "../../utils/icons.js";
import { escapeHtml } from "../../utils/escapeHtml.js";

export const cartView = {
  cart_empty(notices: string[]) {
    return `
    ${notices.length > 0 ? `<blockquote>${icons.warn} ${notices.map(escapeHtml).join("\n")}</blockquote>` : ""}
    <table>
      <tr><td align="center">${icons.box} <b>Корзина пуста</b></td></tr>
    </table>

    <tg-button-row align="center">
      <tg-button type="callback_data" data="main_menu">${icons.shop} Главное меню</tg-button>
      <tg-button type="callback_data" data="catalog" style="primary">${icons.catalog} Каталог</tg-button>
    </tg-button-row>
  `;
  },

  cart_list(
    notices: string[],
    validItems: {
      id: number;
      quantity: number;
      variant: {
        name: string;
        price: number;
      };
    }[],
    total: number,
  ) {
    return `
  ${notices.length > 0 ? `<blockquote>${icons.warn} ${notices.map(escapeHtml).join("\n")}</blockquote>` : ""}
  <table>
    <tr>
      <td><b>Позиция</b></td>
      <td align="center"><b>Кол-во</b></td>
      <td align="right"><b>Сумма</b></td>
    </tr>

    ${validItems
      .map(
        (item) => `
      <tr>
        <td>${escapeHtml(item.variant.name)}</td>
        <td align="center">${item.quantity}</td>
        <td align="right">${(item.variant.price * item.quantity).toLocaleString("ru-RU")} ₸</td>
      </tr>
    `,
      )
      .join("")}

    <tr>
      <td><b>Итого:</b></td>
      <td></td>
      <td align="right"><b>${total.toLocaleString("ru-RU")} ₸</b></td>
    </tr>
  </table>

  ${validItems
    .map(
      (item) => `
    <tg-button-row align="center">
      <tg-button type="callback_data" data="cart_qty:sub:${item.id}" style="danger">-</tg-button>
      <tg-button type="callback_data" data="noop">${escapeHtml(item.variant.name)} (${item.quantity})</tg-button>
      <tg-button type="callback_data" data="cart_qty:add:${item.id}" style="success">+</tg-button>
    </tg-button-row>
  `,
    )
    .join("")}

  <tg-button-row align="center">
    <tg-button type="callback_data" data="checkout" style="primary">${icons.ok} Оформить заказ</tg-button>
    <tg-button type="callback_data" data="clear_cart" style="danger">${icons.trash} Очистить</tg-button>
  </tg-button-row>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="main_menu">${icons.shop} Главное меню</tg-button>
  </tg-button-row>
`;
  },

  clear_cart: ` <table>
     <tr><td align="center">${icons.trash} <b>Корзина очищена</b></td></tr>
     <tr><td align="center"><b>Вернитесь в главное меню</b></td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="main_menu">${icons.shop} Главное меню</tg-button>
  </tg-button-row>`,

  cart_checkout_phone: ` <table>
   <tr><td align="center">${icons.phone} <b>Оформление заказа</b></td></tr>
<tr><td align="center"><b>Введите номер телефона</b></td></tr>
<tr><td align="center">Формат: +7 XXX XXX XX XX</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="cancel_order">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`,

  phone_error: ` <table>
   <tr><td align="center">${icons.warn} <b>Ошибка</b></td></tr>
<tr><td align="center"><b>Телефон указан неверно</b></td></tr>
<tr><td align="center"><b>Повторите попытку</b></td></tr>
<tr><td align="center">Формат: +7 XXX XXX XX XX</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="cancel_order">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`,

  cart_checkout_address(phone: string) {
    return ` <table>
    <tr>
      <td colspan="2" align="center">${icons.address} <b>Заполнение данных</b></td>
    </tr>

    <tr>
      <td align="center">${icons.phone} <b>Телефон:</b></td>
      <td align="center">${escapeHtml(phone)}</td>
    </tr>

    <tr>
      <td colspan="2" align="center"><b>Введите адрес доставки</b></td>
    </tr>
    <tr>
      <td colspan="2" align="center">Минимум 5 символов</td>
    </tr>
  </table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="cancel_order">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`;
  },

  address_error(phone: string | undefined) {
    return `
  <table>
    <tr>
      <td colspan="2" align="center">${icons.warn} <b>Ошибка</b></td>
    </tr>

    <tr>
      <td align="center">${icons.phone} <b>Телефон:</b></td>
      <td align="center">${escapeHtml(phone ?? "—")}</td>
    </tr>

    <tr>
      <td colspan="2" align="center"><b>Адрес не найден</b></td>
    </tr>
    <tr>
      <td colspan="2" align="center">Введите снова</td>
    </tr>
  </table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="cancel_order">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`;
  },

  cart_checkout_confirm(
    cart: {
      quantity: number;
      variant: {
        name: string;
        price: number;
      };
    }[],
    total: number,
    phone: string | undefined,
    address: string | undefined,
  ) {
    return `
<table>
  <tr>
    <td colspan="2" align="center">${icons.orders} <b>Проверьте заказ</b></td>
  </tr>
  <tr>
    <td colspan="2"><b>Товары:</b></td>
  </tr>

  ${cart
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.variant.name)} × ${item.quantity}</td>
      <td align="right">${(item.variant.price * item.quantity).toLocaleString("ru-RU")} ₸</td>
    </tr>
  `,
    )
    .join("")}

  <tr>
    <td><b>Итого:</b></td>
    <td align="right"><b>${total.toLocaleString("ru-RU")} ₸</b></td>
  </tr>
  <tr>
    <td>${icons.phone} <b>Телефон:</b></td>
    <td align="right">${escapeHtml(phone ?? "—")}</td>
  </tr>
  <tr>
    <td>${icons.address} <b>Адрес:</b></td>
    <td align="right">${escapeHtml(address ?? "—")}</td>
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="confirm_order" style="success">${icons.ok} Подтвердить</tg-button>
  <tg-button type="callback_data" data="cancel_order" style="danger">${icons.cancel} Отмена</tg-button>
</tg-button-row>
`;
  },

  cart_receipt(
    order: {
      id: number;
      phone: string | null;
      address: string | null;
      totalPrice: number;
    },
    items: {
      quantity: number;
      variant: {
        price: number;
        name: string;
      };
    }[],
  ) {
    return `
<table>
  <tr>
    <td colspan="2" align="center">${icons.orders} <b>Чек покупателя</b></td>
  </tr>
  <tr>
    <td><b>Заказ:</b></td>
    <td align="right">№${order.id}</td>
  </tr>
  <tr>
    <td colspan="2"><b>Позиции:</b></td>
  </tr>

  ${items
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.variant.name)} × ${item.quantity}</td>
      <td align="right">${(item.variant.price * item.quantity).toLocaleString("ru-RU")} ₸</td>
    </tr>
  `,
    )
    .join("")}

  <tr>
    <td><b>Итого:</b></td>
    <td align="right"><b>${order.totalPrice.toLocaleString("ru-RU")} ₸</b></td>
  </tr>
  <tr>
    <td>${icons.phone} <b>Телефон:</b></td>
    <td align="right">${escapeHtml(order.phone ?? "—")}</td>
  </tr>
  <tr>
    <td>${icons.address} <b>Адрес:</b></td>
    <td align="right">${escapeHtml(order.address ?? "—")}</td>
  </tr>
</table>

<p><tg-spoiler>Спасибо за покупку! Заказ на модерации, сообщим после проверки.</tg-spoiler></p>

<tg-button-row align="center">
  <tg-button type="callback_data" data="main_menu" style="primary">${icons.shop} Главное меню</tg-button>
</tg-button-row>
`;
  },

  cart_adminMessage(
    order: {
      id: number;
      phone: string | null;
      address: string | null;
      totalPrice: number;
    },
    items: {
      quantity: number;
      variant: {
        price: number;
        name: string;
      };
    }[],
    user: {
      firstName: string | null;
      username: string | null;
    },
  ) {
    return `
<table>
  <tr>
    <td colspan="2" align="center">${icons.orders} <b>Новый заказ №${order.id}</b></td>
  </tr>
  <tr>
    <td><b>Клиент:</b></td>
    <td align="right">${escapeHtml(user.firstName ?? "Без имени")} (@${escapeHtml(user.username ?? "нет")})</td>
  </tr>
  <tr>
    <td>${icons.phone} <b>Телефон:</b></td>
    <td align="right">${escapeHtml(order.phone ?? "—")}</td>
  </tr>
  <tr>
    <td>${icons.address} <b>Адрес:</b></td>
    <td align="right">${escapeHtml(order.address ?? "—")}</td>
  </tr>
  <tr>
    <td colspan="2"><b>Товары:</b></td>
  </tr>

  ${items
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.variant.name)} × ${item.quantity}</td>
      <td align="right">${(item.variant.price * item.quantity).toLocaleString("ru-RU")} ₸</td>
    </tr>
  `,
    )
    .join("")}

  <tr>
    <td><b>Итого:</b></td>
    <td align="right"><b>${order.totalPrice.toLocaleString("ru-RU")} ₸</b></td>
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_confirm:${order.id}" style="success">${icons.ok} Принять заказ</tg-button>
  <tg-button type="callback_data" data="admin_cancel:${order.id}" style="danger">${icons.cancel} Отменить заказ</tg-button>
</tg-button-row>
`;
  },
};
