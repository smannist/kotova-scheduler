import { listAbsences } from "../db/repositories/absences";
import { listCleaners } from "../db/repositories/cleaners";
import { setCustomerRegularCleaner } from "../db/repositories/customers";
import { insertSeries } from "../db/repositories/series";
import { insertVisits, listVisits } from "../db/repositories/visits";
import { generateSeries } from "../domain/series";
import { requireCleaner, requireCustomer } from "./notFound";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { InsertVisit } from "../types";

export type SeriesRequest = {
  customerId: number;
  preferredCleanerId: number;
  dayOfMonth: number;
  startTime: string;
  durationMin: number;
  startMonth: string;
  // null = toistaiseksi
  months: number | null;
};

// An open-ended series gets concrete visits this far ahead
export const PLANNING_HORIZON_MONTHS = 12;

const plannedMonthsOf = ({ months }: SeriesRequest) =>
  months ?? PLANNING_HORIZON_MONTHS;

type PreviewRow = ReturnType<typeof generateSeries>[number];

const toVisits = (
  seriesId: number,
  request: SeriesRequest,
  rows: PreviewRow[],
): InsertVisit[] =>
  rows.map((row) => ({
    seriesId,
    customerId: request.customerId,
    cleanerId: row.cleanerId,
    date: row.date,
    startTime: request.startTime,
    durationMin: request.durationMin,
    originalDate: row.originalDate,
    status: row.status,
    reasons: row.reasons,
  }));

// A new customer's first series makes its preferred cleaner their regular cleaner.
const setRegularCleanerIfMissing = (
  db: BunSQLiteDatabase,
  request: SeriesRequest,
) => {
  const customer = requireCustomer(db, request.customerId);
  if (customer.regularCleanerId === null) {
    setCustomerRegularCleaner(db, customer.id, request.preferredCleanerId);
  }
};

// Proposed visits for a recurring cleaning, without saving anything.
export const previewSeries = (
  db: BunSQLiteDatabase,
  request: SeriesRequest,
) => {
  const customer = requireCustomer(db, request.customerId);
  const preferredCleaner = requireCleaner(db, request.preferredCleanerId);

  return generateSeries({
    ...request,
    months: plannedMonthsOf(request),
    preferredCleaner,
    customerArea: customer.area,
    cleaners: listCleaners(db),
    visits: listVisits(db),
    absences: listAbsences(db),
  });
};

/**
 * Saves the series and all its visits, unassigned ones included. The preview
 * is recalculated inside the same transaction, so two planners confirming at
 * the same time cannot double-book a cleaner.
 */
export const confirmSeries = (db: BunSQLiteDatabase, request: SeriesRequest) =>
  db.transaction((tx) => {
    const rows = previewSeries(tx, request);
    const series = insertSeries(tx, request);
    const visits = insertVisits(tx, toVisits(series.id, request, rows));
    setRegularCleanerIfMissing(tx, request);
    return { series, visits };
  });
