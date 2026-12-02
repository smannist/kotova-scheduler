import { join } from "node:path";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

const MIGRATIONS_DIR = join(import.meta.dir, "../../drizzle");

export const applyMigrations = (db: BunSQLiteDatabase) => {
  migrate(db, { migrationsFolder: MIGRATIONS_DIR });
};
