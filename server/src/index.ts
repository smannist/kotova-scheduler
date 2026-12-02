import { app } from "./app";
import { createDb } from "./db/client";
import { applyMigrations } from "./db/migrate";
import { countRowsPerTable } from "./db/repositories/maintenance";
import { seedIfEmpty } from "./db/seed";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

const prepareDatabase = (path: string | undefined): BunSQLiteDatabase => {
  const db = createDb(path);
  applyMigrations(db);
  const seeded = seedIfEmpty(db);

  console.log(
    seeded ? "Seeded demo data:" : "Using existing data:",
    countRowsPerTable(db),
  );

  return db;
};

const startHttpServer = (port: number) => {
  Bun.serve({ port, fetch: app.fetch });
  console.log(`Server listening on http://localhost:${port}`);
};

prepareDatabase(process.env.DB_PATH);
startHttpServer(Number(process.env.PORT ?? 3000));
