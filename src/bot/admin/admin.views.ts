import { icons } from "../../utils/icons.js";
import { escapeHtml } from "../../utils/escapeHtml.js";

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
      <tg-button type="callback_data" data="admin_add_cat:${cat.id}">${escapeHtml(cat.name)}</tg-button>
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
<td align="center"><b>${escapeHtml(productName)}</b></td>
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
<td align="center"><b>${escapeHtml(productName ?? "")}</b></td>
</tr>
<tr>
<td align="center">Название варианта</td>
<td align="center">${escapeHtml(variantName ?? "")}</td>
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
<tr><td colspan="2" align="center">Введите цену целым числом больше 0</td></tr>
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
<td align="center"><b>${escapeHtml(productName ?? "")}</b></td>
</tr>
<tr>
<td align="center">Название варианта</td>
<td align="center">${escapeHtml(variantName ?? "")}</td>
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
<tr><td colspan="2" align="center">Введите кол-во целым числом больше 0</td></tr>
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
<td align="center"><b>${escapeHtml(productName ?? "")}</b></td>
</tr>
<tr>
<td align="center">Название варианта</td>
<td align="center">${escapeHtml(variantName ?? "")}</td>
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
    page = 0,
  ) {
    const pageSize = 8;
    const sorted = [...variants].sort((a, b) => b.stock - a.stock);
    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const currentPage = Math.min(Math.max(0, page), totalPages - 1);
    const slice = sorted.slice(
      currentPage * pageSize,
      (currentPage + 1) * pageSize,
    );

    const paginationRow =
      totalPages > 1
        ? `
<tg-button-row align="center">
  ${currentPage > 0 ? `<tg-button type="callback_data" data="admin_stock:page:${currentPage - 1}">${icons.back}</tg-button>` : ""}
  <tg-button type="callback_data" data="noop">${currentPage + 1} / ${totalPages}</tg-button>
  ${currentPage < totalPages - 1 ? `<tg-button type="callback_data" data="admin_stock:page:${currentPage + 1}">➡️</tg-button>` : ""}
</tg-button-row>`
        : "";

    return `
<table>
  <tr>
    <td align="center">${icons.box} <b>Склад / Остатки (${sorted.length})</b></td>
  </tr>
</table>

${slice
  .map(
    (v) => `
<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_var:${v.id}">${escapeHtml(v.product.name)} — ${escapeHtml(v.name)} (${v.stock} шт.)</tg-button>
</tg-button-row>`,
  )
  .join("\n")}
${paginationRow}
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
    <td colspan="2" align="center">${icons.box} <b>${escapeHtml(v.product.name)}</b></td>
  </tr>
  <tr>
    <td><b>Вариант:</b></td>
    <td align="right">${escapeHtml(v.name)}</td>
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
    const msg = error instanceof Error ? error.message : String(error);
    return `<table>
  <tr>
    <td align="center">${icons.warn} <b>Ошибка</b></td> 
  </tr>
    <tr>
    <td align="center"><code>${escapeHtml(msg)}</code></td> 
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_menu">${icons.back} Назад</tg-button>
</tg-button-row>
`;
  },
};
