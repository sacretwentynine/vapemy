import { InlineKeyboard } from "grammy";

export const mainMenu = new InlineKeyboard()
  .text("Каталог", "catalog") // текст пользователя, key для перехода
  .text("Корзина", "cart") // текст пользователя, key для перехода
  .text("Мои заказы", "my_orders");

export const adminMenu = new InlineKeyboard()
  .text("Склад / Остатки", "admin_stock")
  .row()
  .text("Добавить товар", "admin_add_product");

export const adminMenuHtml = `<table>
  <tr>
    <td align="center"><b>Панель администратора</b></td>
  </tr>
</table>

<tg-button-row align="center">
  <tg-button type="callback_data" data="admin_stock" style="primary">Склад / Остатки</tg-button>
  <tg-button type="callback_data" data="admin_add_product" style="success">Добавить товар</tg-button>
  <tg-button type="callback_data" data="admin_import" style="success">Импорт CSV</tg-button>
</tg-button-row>`;
