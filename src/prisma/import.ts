import { readFile } from "node:fs/promises";
import { importCatalogFromCsv } from "../services/import.service.js";
import { db } from "./db.js";

const text = await readFile("catalog.csv", "utf-8");
const importResult = await importCatalogFromCsv(text);
console.log(importResult);
await db.close();
