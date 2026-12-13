import { icons, tableSpacer } from "../../utils/icons.js";
import { escapeHtml } from "../../utils/escapeHtml.js";

export const catalogView = {
  categories(categories: { id: number; name: string }[]) {
    return `
  <table>
     <tr><td align="center">${icons.shop} <b>Vapemy</b></td></tr>
     <tr><td align="center">${icons.catalog} <b>Каталог</b></td></tr>
     <tr><td align="center"><b>Выбери категорию</b></td></tr>
     ${tableSpacer()}
  </table>

${categories
  .map((cat) => {
    return ` <tg-button-row align="center">
      <tg-button type="callback_data" data="cat:${cat.id}">${escapeHtml(cat.name)}</tg-button>
    </tg-button-row>`;
  })
  .join("\n")}
  
<tg-button-row align="center">
      <tg-button type="callback_data" data="main_menu">${icons.back} Назад</tg-button>
    </tg-button-row>
  `;
  },

  products(availableProd: { id: number; name: string }[]) {
    return `
   <table>
     <tr><td align="center">${icons.shop} <b>Vapemy</b></td></tr>
     ${
       availableProd.length > 0
         ? `<tr><td align="center">${icons.box} <b>Выбери продукцию</b></td></tr>`
         : `<tr><td align="center">${icons.warn} <b>В этой категории продукции нет</b></td></tr>`
     }
     ${tableSpacer()}
   </table>

${availableProd
  .map((prod) => {
    return ` <tg-button-row align="center">
      <tg-button type="callback_data" data="prod:${prod.id}">${escapeHtml(prod.name)}</tg-button>
    </tg-button-row>`;
  })
  .join("\n")}
  
<tg-button-row align="center">
      <tg-button type="callback_data" data="catalog">${icons.back} Назад</tg-button>
    </tg-button-row>
  `;
  },

  productDetails(
    product: {
      name: string;
      description: string | null;
      imageUrl: string | null;
      categoryId: number;
    },
    available: { id: number; name: string; price: number; stock: number }[],
  ) {
    return `
${product.imageUrl ? '<img src="tg://photo?id=banner">' : ""}
   <table>
     <tr><td align="center">${icons.shop} <b>Vapemy</b></td></tr>
     <tr><td align="center"><b>${escapeHtml(product.name)}</b>\n\n${escapeHtml(product.description ?? "оригинальный товар")}\n\n${icons.price} Выберите вариант:</td></tr>
     ${tableSpacer()}
   </table>

${available
  .map((v) => {
    return ` <tg-button-row align="center">
      <tg-button type="callback_data" data="add:${v.id}">${escapeHtml(v.name)} - ${v.price} ₸ (в наличии ${v.stock} шт.)</tg-button>
    </tg-button-row>`;
  })
  .join("\n")}
  
<tg-button-row align="center">
      <tg-button type="callback_data" data="cat:${product.categoryId}">${icons.back} Назад</tg-button>
    </tg-button-row>
  `;
  },
};
