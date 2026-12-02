import { Hono } from "hono";
import { resetAndSeed } from "../db/seed";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export const createDemoRoutes = (db: BunSQLiteDatabase) =>
  new Hono().post("/reset", (c) => {
    resetAndSeed(db);
    return c.body(null, 204);
  });
