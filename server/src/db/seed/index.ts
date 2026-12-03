import { insertAbsences } from "../repositories/absences";
import { insertCleaners } from "../repositories/cleaners";
import { insertCustomers } from "../repositories/customers";
import { deleteAllRows, isDatabaseEmpty } from "../repositories/maintenance";
import { insertVisits } from "../repositories/visits";
import { expandWeeklyVisit } from "./weeklyVisits";

import {
  ABSENCES,
  CLEANERS,
  CUSTOMERS,
  ONE_OFF_VISITS,
  WEEKLY_VISITS,
} from "./data";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { InsertVisit } from "../../types";
import type { SeedVisit } from "./types";

// A visit by someone other than the customer's regular cleaner is a substitute's
const statusOf = (visit: SeedVisit): InsertVisit["status"] => {
  const customer = CUSTOMERS.find(({ id }) => id === visit.customerId);
  return customer?.regularCleanerId === visit.cleanerId ? "OK" : "SUBSTITUTE";
};

const seedVisits = (): InsertVisit[] =>
  [
    ...ONE_OFF_VISITS,
    ...WEEKLY_VISITS.flatMap((weekly) => expandWeeklyVisit(weekly, ABSENCES)),
  ].map((visit) => ({ ...visit, status: statusOf(visit) }));

export const resetAndSeed = (db: BunSQLiteDatabase) => {
  db.transaction((tx) => {
    deleteAllRows(tx);
    insertCleaners(tx, CLEANERS);
    insertCustomers(tx, CUSTOMERS);
    insertAbsences(tx, ABSENCES);
    insertVisits(tx, seedVisits());
  });
};

export const seedIfEmpty = (db: BunSQLiteDatabase): boolean => {
  if (!isDatabaseEmpty(db)) return false;
  resetAndSeed(db);
  return true;
};
