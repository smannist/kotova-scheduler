import { Hono } from "hono";
import { validate } from "../middleware/validate";
import { idParamSchema } from "../schemas/common";
import { newCustomerSchema } from "../schemas/customers";

import {
  createCustomer,
  getCustomerVisits,
  getCustomers,
} from "../services/customers";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export const createCustomerRoutes = (db: BunSQLiteDatabase) =>
  new Hono()
    .get("/", (c) => c.json(getCustomers(db)))
    .post("/", validate("json", newCustomerSchema), (c) =>
      c.json(createCustomer(db, c.req.valid("json")), 201),
    )
    .get("/:id/visits", validate("param", idParamSchema), (c) =>
      c.json(getCustomerVisits(db, c.req.valid("param").id)),
    );
