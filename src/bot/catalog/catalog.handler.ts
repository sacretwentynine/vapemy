import { Composer } from "grammy";
import type { MyContext } from "../../utils/types.js";
import { showRichScreen } from "../../utils/renderScreen.js";
import { catalogView } from "./catalog.views.js";
import { catalogRepo } from "./catalog.repo.js";
import {
  getAvialableProd,
  getCategories,
  getProdDetails,
} from "../../services/catalog.service.js";

export const catalogHandler = new Composer<MyContext>();

catalogHandler.callbackQuery("catalog", async (ctx) => {
  const [, categories] = await Promise.all([
    ctx.answerCallbackQuery(),
    getCategories(),
  ]);
  await showRichScreen(ctx, catalogView.categories(categories));
});

catalogHandler.callbackQuery(/^cat:(\d+)$/, async (ctx) => {
  const categoryId = Number(ctx.match[1]);

  const [, availableProd] = await Promise.all([
    ctx.answerCallbackQuery(),
    getAvialableProd(categoryId),
  ]);

  await showRichScreen(ctx, catalogView.products(availableProd));
});

catalogHandler.callbackQuery(/^prod:(\d+)$/, async (ctx) => {
  const productId = Number(ctx.match[1]);

  await ctx.answerCallbackQuery();
  const details = await getProdDetails(productId);
  if (!details) return;
  const { product, available } = details;
  await showRichScreen(
    ctx,
    catalogView.productDetails(product, available),
    product.imageUrl ?? undefined,
  );
});
