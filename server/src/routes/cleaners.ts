import { Hono } from "hono";
import { listCleaners } from "../db/repositories/cleaners";
import { validate } from "../middleware/validate";
import { scheduleQuerySchema } from "../schemas/cleaners";
import { idParamSchema } from "../schemas/common";
import { getCleanerSchedule } from "../services/schedule";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export const createCleanerRoutes = (db: BunSQLiteDatabase) =>
  new Hono()
    .get("/", (c) => c.json(listCleaners(db)))
    .get(
      "/:id/schedule",
      validate("param", idParamSchema),
      validate("query", scheduleQuerySchema),
      (c) => {
        const { id } = c.req.valid("param");
        const { month } = c.req.valid("query");
        return c.json(getCleanerSchedule(db, id, month));
      },
    );
