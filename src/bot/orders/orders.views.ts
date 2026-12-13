import { icons } from "../../utils/icons.js";
import { escapeHtml } from "../../utils/escapeHtml.js";

const ORDER_STATUS: Record<string, string> = {
  NEW: `${icons.warn} Ожидает подтверждения`,
  CONFIRMED: `${icons.ok} Подтвержден`,
  CANCELLED: `${icons.cancel} Отменен`,
};

export const ordersView = {
  empty: `<table>
     <tr><td align="center">${icons.orders} <b>Заказов нет</b></td></tr>
</table>

    <tg-button-row align="center">
      <tg-button type="callback_data" data="catalog">${icons.catalog} Каталог</tg-button>
      <tg-button type="callback_data" data="main_menu">${icons.shop} Главное меню</tg-button>
    </tg-button-row>`,

  list(
    orders: {
      id: number;
      totalPrice: number;
      status: string;
    }[],
  ) {
    return `
<table>
  <tr>
    <td align="center">${icons.orders} <b>Мои заказы</b></td>
  </tr>
</table>

${orders
  .map(
    (o) => `
<tg-button-row align="center">
  <tg-button type="callback_data" data="my_order:${o.id}">Заказ №${o.id} — ${o.totalPrice.toLocaleString("ru-RU")} ₸ (${ORDER_STATUS[o.status] ?? escapeHtml(o.status)})</tg-button>
</tg-button-row>`,
  )
  .join("\n")}

<tg-button-row align="center">
  <tg-button type="callback_data" data="main_menu">${icons.back} Назад</tg-button>
</tg-button-row>
`;
  },

  details(orderDetails: {
    id: number;
    status: string;
    createdAt: Date;
    phone: string | null;
    address: string | null;
    totalPrice: number;
    items: {
      quantity: number;
      price: number;
      variant: { name: string };
    }[];
  }) {
    return `<table>
  <tr>
    <td colspan="2" align="center">${icons.orders} <b>Заказ №${orderDetails.id}</b></td>
  </tr>
  <tr>
    <td><b>Статус:</b></td>
    <td align="right">${ORDER_STATUS[orderDetails.status] ?? escapeHtml(orderDetails.status)}</td>
  </tr>
  <tr>
    <td><b>Дата:</b></td>
    <td align="right">${orderDetails.createdAt.toLocaleDateString("ru-RU")}</td>
  </tr>
  <tr>
    <td>${icons.phone} <b>Телефон:</b></td>
    <td align="right">${escapeHtml(orderDetails.phone ?? "—")}</td>
  </tr>
  <tr>
    <td>${icons.address} <b>Адрес:</b></td>
    <td align="right">${escapeHtml(orderDetails.address ?? "—")}</td>
  </tr>
  <tr>
    <td colspan="2"><b>Состав заказа:</b></td>
  </tr>

  ${orderDetails.items
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.variant.name)} × ${item.quantity}</td>
      <td align="right">${(item.price * item.quantity).toLocaleString("ru-RU")} ₸</td>
    </tr>
  `,
    )
    .join("")}

  <tr>
    <td><b>Итого:</b></td>
    <td align="right"><b>${orderDetails.totalPrice.toLocaleString("ru-RU")} ₸</b></td>
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="my_orders">${icons.back} Назад</tg-button>
  <tg-button type="callback_data" data="main_menu">${icons.shop} Главное меню</tg-button>
</tg-button-row>
`;
  },
};
