import { findCleanerById } from "../db/repositories/cleaners";
import { findCustomerById } from "../db/repositories/customers";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export class NotFoundError extends Error {
  constructor(resource: string, id: number) {
    super(`${resource} ${id} not found`);
    this.name = "NotFoundError";
  }
}

export const requireCleaner = (db: BunSQLiteDatabase, id: number) => {
  const cleaner = findCleanerById(db, id);
  if (!cleaner) throw new NotFoundError("Cleaner", id);
  return cleaner;
};

export const requireCustomer = (db: BunSQLiteDatabase, id: number) => {
  const customer = findCustomerById(db, id);
  if (!customer) throw new NotFoundError("Customer", id);
  return customer;
};
