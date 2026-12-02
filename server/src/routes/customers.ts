import { Hono } from "hono";
import { listCustomers } from "../db/repositories/customers";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export const createCustomerRoutes = (db: BunSQLiteDatabase) =>
  new Hono().get("/", (c) => c.json(listCustomers(db)));
