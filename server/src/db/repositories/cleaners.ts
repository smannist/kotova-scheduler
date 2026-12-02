import { asc, eq } from "drizzle-orm";
import { cleaners } from "../schema";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { InsertCleaner, SelectCleaner } from "../../types";

export const listCleaners = (db: BunSQLiteDatabase): SelectCleaner[] =>
  db.select().from(cleaners).orderBy(asc(cleaners.name)).all();

export const findCleanerById = (
  db: BunSQLiteDatabase,
  id: number,
): SelectCleaner | undefined =>
  db.select().from(cleaners).where(eq(cleaners.id, id)).get();

export const insertCleaners = (
  db: BunSQLiteDatabase,
  newCleaners: InsertCleaner[],
) => {
  db.insert(cleaners).values(newCleaners).run();
};
