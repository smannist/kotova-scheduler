import { Hono } from "hono";
import { validate } from "../middleware/validate";
import { seriesRequestSchema } from "../schemas/series";
import { confirmSeries, previewSeries } from "../services/series";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export const createSeriesRoutes = (db: BunSQLiteDatabase) =>
  new Hono()
    .post("/preview", validate("json", seriesRequestSchema), (c) =>
      c.json(previewSeries(db, c.req.valid("json"))),
    )
    .post("/", validate("json", seriesRequestSchema), (c) =>
      c.json(confirmSeries(db, c.req.valid("json")), 201),
    );
