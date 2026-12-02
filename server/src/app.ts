import { Hono } from "hono";
import { logger } from "hono/logger";
import { handleError, handleUnknownRoute } from "./errors";
import { createAvailabilityRoutes } from "./routes/availability";
import { createCleanerRoutes } from "./routes/cleaners";
import { createCustomerRoutes } from "./routes/customers";
import { createDemoRoutes } from "./routes/demo";
import { createHealthRoutes } from "./routes/health";
import { createSeriesRoutes } from "./routes/series";
import { createVisitRoutes } from "./routes/visits";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

const createApiRoutes = (db: BunSQLiteDatabase) =>
  new Hono()
    .route("/health", createHealthRoutes())
    .route("/cleaners", createCleanerRoutes(db))
    .route("/customers", createCustomerRoutes(db))
    .route("/series", createSeriesRoutes(db))
    .route("/visits", createVisitRoutes(db))
    .route("/availability", createAvailabilityRoutes(db))
    .route("/demo", createDemoRoutes(db));

// Note: request logging is off during testing
export const createApp = (
  db: BunSQLiteDatabase,
  { logRequests = false }: { logRequests?: boolean } = {},
) => {
  const app = new Hono();
  if (logRequests) app.use(logger());

  return app
    .route("/api", createApiRoutes(db))
    .onError(handleError)
    .notFound(handleUnknownRoute);
};

// Route types for the client's typed fetch -> Hono RPC
export type AppType = ReturnType<typeof createApp>;
