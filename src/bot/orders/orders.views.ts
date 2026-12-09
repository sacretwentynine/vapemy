const ORDER_STATUS: Record<string, string> = {
  NEW: "Ожидает подтверждения",
  CONFIRMED: "Подтвержден",
  CANCELLED: "Отменен",
};

export const ordersView = {
  empty: `<table>
     <tr><td align="center"><b>Заказов нет</b></td></tr>
</table>

    <tg-button-row align="center">
      <tg-button type="callback_data" data="catalog" >
        Каталог
      </tg-button>
      <tg-button type="callback_data" data="main_menu" >
        Главное меню
      </tg-button>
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
    <td align="center"><b>Мои заказы</b></td>
  </tr>
</table>

${orders
  .map(
    (o) => `
<tg-button-row align="center">
  <tg-button type="callback_data" data="my_order:${o.id}">Заказ №${o.id} — ${o.totalPrice.toLocaleString("ru-RU")} ₸ (${ORDER_STATUS[o.status] ?? o.status})</tg-button>
</tg-button-row>`,
  )
  .join("\n")}

<tg-button-row align="center">
  <tg-button type="callback_data" data="main_menu">Назад</tg-button>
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
    <td colspan="2" align="center"><b>Заказ №${orderDetails.id}</b></td>
  </tr>
  <tr>
    <td><b>Статус:</b></td>
    <td align="right">${ORDER_STATUS[orderDetails.status] ?? orderDetails.status}</td>
  </tr>
  <tr>
    <td><b>Дата:</b></td>
    <td align="right">${orderDetails.createdAt.toLocaleDateString("ru-RU")}</td>
  </tr>
  <tr>
    <td><b>Телефон:</b></td>
    <td align="right">${orderDetails.phone ?? "—"}</td>
  </tr>
  <tr>
    <td><b>Адрес:</b></td>
    <td align="right">${orderDetails.address ?? "—"}</td>
  </tr>
  <tr>
    <td colspan="2"><b>Состав заказа:</b></td>
  </tr>

  ${orderDetails.items
    .map(
      (item) => `
    <tr>
      <td>${item.variant.name} × ${item.quantity}</td>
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
  <tg-button type="callback_data" data="my_orders">Назад</tg-button>
  <tg-button type="callback_data" data="main_menu">Главное меню</tg-button>
</tg-button-row>
`;
  },
};
