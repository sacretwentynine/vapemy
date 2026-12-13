import type { Context, SessionFlavor } from "grammy";

export interface SessionData {
  step:
    | "idle"
    | "phone"
    | "address"
    | "confirm"
    | "admin_prod"
    | "admin_var"
    | "admin_price"
    | "admin_stock"
    | "admin_import";
  phone?: string | undefined;
  address?: string | undefined;
  lastMessageId?: number | undefined;
  newProduct?:
    | {
        categoryId?: number;
        productName?: string;
        variantName?: string;
        price?: number;
      }
    | undefined;
}
export type MyContext = Context & SessionFlavor<SessionData>;
