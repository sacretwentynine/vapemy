import { icons } from "../../utils/icons.js";

export const adminView = {
  orderConfirmedAdmin(orderId: number) {
    return `<table><tr><td align="center">${icons.ok} <b>Заказ №${orderId} подтверждён!</b></td></tr></table>`;
  },

  orderConfirmedUser(orderId: number) {
    return `<table><tr><td align="center">${icons.ok} <b>Ваш заказ №${orderId} подтверждён!</b></td></tr></table>`;
  },

  orderCancelledAdmin(orderId: number) {
    return `<table><tr><td align="center">${icons.cancel} <b>Заказ №${orderId} отменен!</b></td></tr></table>`;
  },

  orderCancelledUser(orderId: number) {
    return `<table><tr><td align="center">${icons.cancel} <b>Ваш заказ №${orderId} отменен!</b></td></tr></table>`;
  },

  addSelectCategory(categories: { id: number; name: string }[]) {
    return `
  <table>
     <tr><td align="center">${icons.shop} <b>Vapemy</b></td></tr>
     <tr><td align="center">${icons.catalog} <b>Каталог</b></td></tr>
     <tr><td align="center"><b>Выбери категорию</b></td></tr>
</table>

${categories
  .map((cat) => {
    return ` <tg-button-row align="center">
      <tg-button type="callback_data" data="admin_add_cat:${cat.id}">${cat.name}</tg-button>
    </tg-button-row>`;
  })
  .join("\n")}
  
<tg-button-row align="center">
      <tg-button type="callback_data" data="admin_cancel_add">${icons.cancel} Отмена</tg-button>
    </tg-button-row>
  `;
  },

  addAskProduct: ` <table>
   <tr><td colspan="2" align="center">${icons.add} <b>Добавление товара</b></td></tr>
<tr><td align="center"><b>Введите название товара</b></td></tr>
<tr><td align="center">(например, WAKA soPro 20000 или Husky Double Ice)</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_cancel_add">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`,

  addAskVariant(productName: string) {
    return ` <table>
   <tr><td colspan="2" align="center">${icons.add} <b>Добавление товара</b></td></tr>
<tr>
<td align="center"><b>Название товара</b></td>
<td align="center"><b>${productName}</b></td>
</tr>
<tr><td colspan="2" align="center">Введите название варианта</td></tr>
<tr><td colspan="2" align="center">(например, WAKA soPro 20000 Клубника малина или Husky Double Ice Холодная вишня)</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_cancel_add">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`;
  },

  addAskPrice(
    productName: string | undefined,
    variantName: string | undefined,
  ) {
    return ` <table>
   <tr><td colspan="2" align="center">${icons.add} <b>Добавление товара</b></td></tr>
<tr>
<td align="center"><b>Название товара</b></td>
<td align="center"><b>${productName}</b></td>
</tr>
<tr>
<td align="center">Название варианта</td>
<td align="center">${variantName}</td>
</tr>
<tr><td colspan="2" align="center">${icons.price} Введите цену</td></tr>
<tr><td colspan="2" align="center">(Например 5000 или 15000)</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_cancel_add">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`;
  },

  addPriceError: `<table>
   <tr><td colspan="2" align="center">${icons.add} <b>Добавление товара</b></td></tr>
<tr><td colspan="2" align="center">${icons.warn} <b>Ошибка</b></td></tr>
<tr><td colspan="2" align="center">Введите цену числом больше 0</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_cancel_add">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`,

  addAskStock(
    productName: string | undefined,
    variantName: string | undefined,
    price: number | undefined,
  ) {
    return ` <table>
   <tr><td colspan="2" align="center">${icons.add} <b>Добавление товара</b></td></tr>
<tr>
<td align="center"><b>Название товара</b></td>
<td align="center"><b>${productName}</b></td>
</tr>
<tr>
<td align="center">Название варианта</td>
<td align="center">${variantName}</td>
</tr>
<tr>
<td align="center">${icons.price} Цена за ед</td>
<td align="center">${price}</td>
</tr>
<tr><td colspan="2" align="center">${icons.box} Введите кол-во доступное на складе</td></tr>
<tr><td colspan="2" align="center">(Например 1 или 5)</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_cancel_add">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`;
  },

  addStockError: `<table>
   <tr><td colspan="2" align="center">${icons.add} <b>Добавление товара</b></td></tr>
<tr><td colspan="2" align="center">${icons.warn} <b>Ошибка</b></td></tr>
<tr><td colspan="2" align="center">Введите кол-во числом больше 0</td></tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_cancel_add">${icons.cancel} Отмена</tg-button>
  </tg-button-row>`,

  addSuccess(
    productName: string | undefined,
    variantName: string | undefined,
    price: number | undefined,
    finalStock: number,
  ) {
    return ` <table>
   <tr><td colspan="2" align="center">${icons.ok} <b>Добавлено!</b></td></tr>
<tr>
<td align="center"><b>Название товара</b></td>
<td align="center"><b>${productName}</b></td>
</tr>
<tr>
<td align="center">Название варианта</td>
<td align="center">${variantName}</td>
</tr>
<tr>
<td align="center">${icons.price} Цена за ед</td>
<td align="center">${price}</td>
</tr>
<tr>
<td align="center">${icons.box} Итоговое кол-во на складе</td>
<td align="center">${finalStock}</td>
</tr>
</table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_add_product">${icons.add} Добавить еще</tg-button>
  </tg-button-row>
  
   <tg-button-row align="center">
    <tg-button type="callback_data" data="admin_menu">${icons.admin} Админ меню</tg-button>
  </tg-button-row>`;
  },

  stockList(
    variants: {
      product: { name: string };
      id: number;
      name: string;
      stock: number;
    }[],
  ) {
    const sorted = [...variants].sort((a, b) => b.stock - a.stock);
    return `
<table>
  <tr>
    <td align="center">${icons.box} <b>Склад / Остатки</b></td>
  </tr>
</table>

${sorted
  .map(
    (v) => `
<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_var:${v.id}">${v.product.name} — ${v.name} (${v.stock} шт.)</tg-button>
</tg-button-row>`,
  )
  .join("\n")}

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_menu">${icons.back} Назад</tg-button>
</tg-button-row>
`;
  },

  variantDetails(v: {
    id: number;
    name: string;
    price: number;
    stock: number;
    product: { name: string };
  }) {
    return `
<table>
  <tr>
    <td colspan="2" align="center">${icons.box} <b>${v.product.name}</b></td>
  </tr>
  <tr>
    <td><b>Вариант:</b></td>
    <td align="right">${v.name}</td>
  </tr>
  <tr>
    <td>${icons.price} <b>Цена:</b></td>
    <td align="right">${v.price.toLocaleString("ru-RU")} ₸</td>
  </tr>
  <tr>
    <td><b>Остаток:</b></td>
    <td align="right"><b>${v.stock} шт.</b></td>
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_stock:add:${v.id}" style="success">+1</tg-button>
  <tg-button type="callback_data" data="admin_var_del:${v.id}" style="danger">${icons.trash} Удалить</tg-button>
  <tg-button type="callback_data" data="admin_stock:sub:${v.id}" style="danger">-1</tg-button>
</tg-button-row>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_stock">${icons.back} Назад</tg-button>
</tg-button-row>
`;
  },

  importPrompt: `<table>
  <tr>
    <td align="center">${icons.file} <b>Заполнять по шаблону:</b></td> 
  </tr>
  <tr>
    <td align="center"><code>category;product;description;imageUrl;variant;price;stock</code></td>
   </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_menu">${icons.back} Назад</tg-button>
</tg-button-row>
`,

  importNeedCsv: `<table>
  <tr>
    <td align="center">${icons.warn} <b>Нужен файл .csv</b></td> 
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_menu">${icons.back} Назад</tg-button>
</tg-button-row>
`,

  importSuccess(created: number, updated: number) {
    return `<table>
  <tr>
    <td align="center">${icons.ok} <b>Создано новых: ${created}</b></td> 
  </tr>
   <tr>
    <td align="center"><b>Обновлено: ${updated}</b></td> 
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_menu">${icons.back} Назад</tg-button>
</tg-button-row>
`;
  },

  importError(error: unknown) {
    return `<table>
  <tr>
    <td align="center">${icons.warn} <b>Ошибка</b></td> 
  </tr>
    <tr>
    <td align="center"><code>${error}</code></td> 
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_menu">${icons.back} Назад</tg-button>
</tg-button-row>
`;
  },
};
