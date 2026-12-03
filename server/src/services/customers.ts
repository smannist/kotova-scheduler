import { listCleaners } from "../db/repositories/cleaners";
import { insertCustomer, listCustomers } from "../db/repositories/customers";
import { listVisitsByCustomerId } from "../db/repositories/visits";
import { estimateDurationMin } from "../domain/duration";
import { ValidationError } from "../errors";
import { requireCustomer } from "./notFound";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { InsertCustomer, SelectCustomer } from "../types";

type NewCustomer = Pick<
  InsertCustomer,
  | "firstName"
  | "lastName"
  | "streetAddress"
  | "postalCode"
  | "city"
  | "area"
  | "squareMeters"
  | "notes"
>;

// A suggested visit length based on the size of the customer's home
const withEstimate = (customer: SelectCustomer) => ({
  ...customer,
  estimatedDurationMin: estimateDurationMin(customer.squareMeters),
});

// can only take customers from areas where some cleaner works
const requireServedArea = (db: BunSQLiteDatabase, area: string) => {
  if (!listCleaners(db).some((cleaner) => cleaner.area === area)) {
    throw new ValidationError([
      { path: "area", message: "No cleaners work in this area" },
    ]);
  }
};

export const getCustomers = (db: BunSQLiteDatabase) =>
  listCustomers(db).map(withEstimate);

// A new customer has no regular cleaner until their first plan is saved
export const createCustomer = (db: BunSQLiteDatabase, input: NewCustomer) => {
  requireServedArea(db, input.area);
  return withEstimate(insertCustomer(db, input));
};

export const getCustomerVisits = (
  db: BunSQLiteDatabase,
  customerId: number,
) => {
  requireCustomer(db, customerId);
  return listVisitsByCustomerId(db, customerId);
};
