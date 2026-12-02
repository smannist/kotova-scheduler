import { createDb, IN_MEMORY_DB_PATH } from "../src/db/client";
import { applyMigrations } from "../src/db/migrate";
import { resetAndSeed } from "../src/db/seed";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

/** A fresh in-memory database with all tables but no rows. */
export const createEmptyDb = (): BunSQLiteDatabase => {
  const db = createDb(IN_MEMORY_DB_PATH);
  applyMigrations(db);
  return db;
};

/** A fresh in-memory database filled with the demo seed data. */
export const createSeededDb = (): BunSQLiteDatabase => {
  const db = createEmptyDb();
  resetAndSeed(db);
  return db;
};
