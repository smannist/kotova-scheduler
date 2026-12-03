import { sql } from "drizzle-orm";

import {
  check,
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

import type { Weekday } from "../domain/weekday";
import type { Reason } from "../types";

// Note: dates are stored as date-only strings in format "YYYY-MM-DD" and times as "HH:MM".

export const absenceTypes = ["VACATION", "SICK", "OTHER"] as const;

/**
 * Who cleans the visit. Whether the date was moved is a separate fact:
 * a visit is moved exactly when 'originalDate' is not null.
 * - OK: the preferred cleaner
 * - SUBSTITUTE: another cleaner covers
 * - UNASSIGNED: nobody was available; needs manual handling
 */
export const visitStatuses = ["OK", "SUBSTITUTE", "UNASSIGNED"] as const;

// SQL list literal for CHECK constraints, e.g. ('OK', 'SUBSTITUTE'). Values are our own constants.
const sqlList = (values: readonly string[]) =>
  sql.raw(`(${values.map((value) => `'${value}'`).join(", ")})`);

export const cleaners = sqliteTable(
  "cleaners",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    name: text().notNull(),
    area: text().notNull(),
    workDays: text({ mode: "json" }).$type<Weekday[]>().notNull(),
    workStart: text().notNull(),
    workEnd: text().notNull(),
  },
  (table) => [
    check("cleaners_work_hours", sql`${table.workStart} < ${table.workEnd}`),
  ],
);

export const customers = sqliteTable(
  "customers",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    firstName: text().notNull(),
    lastName: text().notNull(),
    streetAddress: text().notNull(),
    postalCode: text().notNull(),
    city: text().notNull(),
    // service area, which decides the cleaners
    area: text().notNull(),
    squareMeters: integer().notNull(),
    notes: text().notNull().default(""),
    regularCleanerId: integer().references(() => cleaners.id),
  },
  (table) => [
    check("customers_size", sql`${table.squareMeters} > 0`),
    check(
      "customers_postal_code",
      sql`${table.postalCode} GLOB '[0-9][0-9][0-9][0-9][0-9]'`,
    ),
  ],
);

export const absences = sqliteTable(
  "absences",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    cleanerId: integer()
      .notNull()
      .references(() => cleaners.id),
    startDate: text().notNull(),
    endDate: text().notNull(),
    type: text({ enum: absenceTypes }).notNull(),
  },
  (table) => [
    index("absences_cleaner_idx").on(table.cleanerId),
    check("absences_type", sql`${table.type} IN ${sqlList(absenceTypes)}`),
    check("absences_date_range", sql`${table.startDate} <= ${table.endDate}`),
  ],
);

export const series = sqliteTable(
  "series",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    customerId: integer()
      .notNull()
      .references(() => customers.id),
    preferredCleanerId: integer()
      .notNull()
      .references(() => cleaners.id),
    dayOfMonth: integer().notNull(),
    startTime: text().notNull(),
    durationMin: integer().notNull(),
    startMonth: text().notNull(),
    // null = toistaiseksi (until further notice)
    months: integer(),
    createdAt: text()
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
  },
  (table) => [
    check("series_day_of_month", sql`${table.dayOfMonth} BETWEEN 1 AND 31`),
    check(
      "series_months",
      sql`${table.months} IS NULL OR ${table.months} BETWEEN 1 AND 12`,
    ),
    check("series_duration", sql`${table.durationMin} > 0`),
  ],
);

export const visits = sqliteTable(
  "visits",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    seriesId: integer().references(() => series.id),
    customerId: integer()
      .notNull()
      .references(() => customers.id),
    cleanerId: integer().references(() => cleaners.id),
    date: text().notNull(),
    startTime: text().notNull(),
    durationMin: integer().notNull(),
    originalDate: text(),
    status: text({ enum: visitStatuses }).notNull(),
    reasons: text({ mode: "json" }).$type<Reason[]>().notNull().default([]),
  },
  (table) => [
    index("visits_cleaner_date_idx").on(table.cleanerId, table.date),
    check("visits_status", sql`${table.status} IN ${sqlList(visitStatuses)}`),
    check(
      "visits_unassigned_has_no_cleaner",
      sql`(${table.status} = 'UNASSIGNED') = (${table.cleanerId} IS NULL)`,
    ),
    check("visits_duration", sql`${table.durationMin} > 0`),
  ],
);
