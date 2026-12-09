import { icons } from "../../utils/icons.js";
export const pages = {
  home: `
  <img src="tg://photo?id=banner">
  <table>
     <tr><td align="center">${icons.shop} <b>Vapemy</b></td></tr>
     <tr><td align="center"><b>Главное меню</b></td></tr>
     <tr><td align="center">${icons.adult} <b>Одноразки и поды</b></td></tr>
  </table>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="catalog">${icons.catalog} Каталог</tg-button>
    <tg-button type="callback_data" data="cart">${icons.box} Корзина</tg-button>
  </tg-button-row>

  <tg-button-row align="center">
    <tg-button type="callback_data" data="my_orders">${icons.orders} Мои заказы</tg-button>
  </tg-button-row>
 `,
};

export const mainMenuBanner =
  "https://i.ibb.co.com/PZkKLL1X/e198d833-3dd5-464a-a93b-b3d283ee4029.webp";
