import { beforeEach } from "bun:test";
import { createSeededDb } from "./helpers";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

// Note: preloaded via bunfig.toml, so this hook runs before every test in every file
export let db: BunSQLiteDatabase;

beforeEach(() => {
  db = createSeededDb();
});
