import { asc, eq } from "drizzle-orm";
import { customers } from "../schema";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { InsertCustomer, SelectCustomer } from "../../types";

export const listCustomers = (db: BunSQLiteDatabase): SelectCustomer[] =>
  db
    .select()
    .from(customers)
    .orderBy(asc(customers.lastName), asc(customers.firstName))
    .all();

export const findCustomerById = (
  db: BunSQLiteDatabase,
  id: number,
): SelectCustomer | undefined =>
  db.select().from(customers).where(eq(customers.id, id)).get();

export const setCustomerRegularCleaner = (
  db: BunSQLiteDatabase,
  customerId: number,
  cleanerId: number,
) => {
  db.update(customers)
    .set({ regularCleanerId: cleanerId })
    .where(eq(customers.id, customerId))
    .run();
};

export const insertCustomer = (
  db: BunSQLiteDatabase,
  newCustomer: InsertCustomer,
): SelectCustomer => db.insert(customers).values(newCustomer).returning().get();

export const insertCustomers = (
  db: BunSQLiteDatabase,
  newCustomers: InsertCustomer[],
) => {
  db.insert(customers).values(newCustomers).run();
};
