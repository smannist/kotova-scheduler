import { series } from "../schema";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { InsertSeries, SelectSeries } from "../../types";

export const insertSeries = (
  db: BunSQLiteDatabase,
  newSeries: InsertSeries,
): SelectSeries => db.insert(series).values(newSeries).returning().get();
