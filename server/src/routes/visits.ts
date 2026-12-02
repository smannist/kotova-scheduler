import { Hono } from "hono";
import { listUnassignedVisits } from "../db/repositories/visits";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export const createVisitRoutes = (db: BunSQLiteDatabase) =>
  new Hono().get("/unassigned", (c) => c.json(listUnassignedVisits(db)));
