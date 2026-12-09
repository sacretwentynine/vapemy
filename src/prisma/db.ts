import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "./contract.d.js";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./contract.json" with { type: "json" };

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL не добавлена");
}

const contract = contractFromJson<Contract>(contractJson);

export const db = postgres<Contract>({
  contract,
  url,
});

export const orm = db.orm.public;
