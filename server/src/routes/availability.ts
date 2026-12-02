import { Hono } from "hono";
import { validate } from "../middleware/validate";
import { availabilityQuerySchema } from "../schemas/availability";
import { getAvailability } from "../services/availability";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export const createAvailabilityRoutes = (db: BunSQLiteDatabase) =>
  new Hono().get("/", validate("query", availabilityQuerySchema), (c) =>
    c.json(getAvailability(db, c.req.valid("query"))),
  );
