import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { drizzle } from "drizzle-orm/bun-sqlite";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

const DEFAULT_DB_PATH = join(import.meta.dir, "../../data/demo.sqlite");
export const IN_MEMORY_DB_PATH = ":memory:";

/**
 * Opens (or creates) the SQLite database file. Does not create tables:
 * should be followed by 'applyMigrations'.
 * You can pass 'IN_MEMORY_DB_PATH' for an isolated in-memory database, e.g. in tests.
 */
export const createDb = (path: string = DEFAULT_DB_PATH): BunSQLiteDatabase => {
  if (path !== IN_MEMORY_DB_PATH) {
    mkdirSync(dirname(path), { recursive: true });
  }

  const sqlite = new Database(path, { create: true });

  sqlite.run("PRAGMA foreign_keys = ON;");

  return drizzle({ client: sqlite, casing: "snake_case" });
};
