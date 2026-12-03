import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { Weekday } from "../src/domain/weekday";
import {
  absences,
  cleaners,
  customers,
  series,
  visits,
} from "../src/db/schema";

import type { InsertCustomer, InsertSeries, InsertVisit } from "../src/types";

const visit = (overrides: Partial<InsertVisit> = {}): InsertVisit => ({
  customerId: 2, // Lindholm
  cleanerId: 1, // Anna
  date: "2027-03-03",
  startTime: "09:00",
  durationMin: 180,
  status: "OK",
  ...overrides,
});

describe("visits", () => {
  it("accepts an assigned visit and an UNASSIGNED visit without a cleaner", () => {
    db.insert(visits).values(visit()).run();
    db.insert(visits)
      .values(visit({ cleanerId: null, status: "UNASSIGNED" }))
      .run();
  });

  it("rejects an UNASSIGNED visit that has a cleaner", () => {
    expect(() =>
      db
        .insert(visits)
        .values(visit({ status: "UNASSIGNED" }))
        .run(),
    ).toThrow("CHECK constraint failed: visits_unassigned_has_no_cleaner");
  });

  it("rejects an assigned visit without a cleaner", () => {
    expect(() =>
      db
        .insert(visits)
        .values(visit({ cleanerId: null }))
        .run(),
    ).toThrow("CHECK constraint failed: visits_unassigned_has_no_cleaner");
  });

  it("rejects an unknown status", () => {
    expect(() =>
      db
        .insert(visits)
        .values(visit({ status: "MOVED" as never }))
        .run(),
    ).toThrow("CHECK constraint failed: visits_status");
  });

  it("rejects a non-positive duration", () => {
    expect(() =>
      db
        .insert(visits)
        .values(visit({ durationMin: 0 }))
        .run(),
    ).toThrow("CHECK constraint failed: visits_duration");
  });

  it("rejects a cleaner id that does not exist", () => {
    expect(() =>
      db
        .insert(visits)
        .values(visit({ cleanerId: 9999 }))
        .run(),
    ).toThrow("FOREIGN KEY constraint failed");
  });
});

describe("absences", () => {
  it("rejects an end date before the start date", () => {
    expect(() =>
      db
        .insert(absences)
        .values({
          cleanerId: 1, // Anna
          startDate: "2027-03-10",
          endDate: "2027-03-09",
          type: "SICK",
        })
        .run(),
    ).toThrow("CHECK constraint failed: absences_date_range");
  });

  it("accepts a one-day absence", () => {
    db.insert(absences)
      .values({
        cleanerId: 1, // Anna
        startDate: "2027-03-10",
        endDate: "2027-03-10",
        type: "SICK",
      })
      .run();
  });
});

describe("series", () => {
  const newSeries = (overrides: Partial<InsertSeries> = {}) => ({
    customerId: 2, // Lindholm
    preferredCleanerId: 1, // Anna
    dayOfMonth: 20,
    startTime: "09:00",
    durationMin: 180,
    startMonth: "2026-12",
    months: 6,
    ...overrides,
  });

  it("accepts a valid series", () => {
    db.insert(series).values(newSeries()).run();
  });

  it("accepts a series without an end (toistaiseksi)", () => {
    db.insert(series)
      .values(newSeries({ months: null }))
      .run();
  });

  it.each([
    { overrides: { dayOfMonth: 0 }, constraint: "series_day_of_month" },
    { overrides: { dayOfMonth: 32 }, constraint: "series_day_of_month" },
    { overrides: { months: 0 }, constraint: "series_months" },
    { overrides: { months: 13 }, constraint: "series_months" },
    { overrides: { durationMin: 0 }, constraint: "series_duration" },
  ])("rejects $overrides ($constraint)", ({ overrides, constraint }) => {
    expect(() => db.insert(series).values(newSeries(overrides)).run()).toThrow(
      `CHECK constraint failed: ${constraint}`,
    );
  });
});

describe("cleaners", () => {
  it("rejects working hours that end before they start", () => {
    expect(() =>
      db
        .insert(cleaners)
        .values({
          name: "Testi Siivooja",
          area: "Kallio",
          workDays: [Weekday.Mon, Weekday.Fri],
          workStart: "16:00",
          workEnd: "08:00",
        })
        .run(),
    ).toThrow("CHECK constraint failed: cleaners_work_hours");
  });
});

describe("customers", () => {
  const newCustomer = (overrides: Partial<InsertCustomer> = {}) => ({
    firstName: "Testi",
    lastName: "Asiakas",
    streetAddress: "Testikatu 1",
    postalCode: "00530",
    city: "Helsinki",
    area: "Kallio",
    squareMeters: 60,
    ...overrides,
  });

  it.each([
    { overrides: { squareMeters: 0 }, constraint: "customers_size" },
    { overrides: { postalCode: "530" }, constraint: "customers_postal_code" },
    { overrides: { postalCode: "0053A" }, constraint: "customers_postal_code" },
  ])("rejects $overrides ($constraint)", ({ overrides, constraint }) => {
    expect(() =>
      db.insert(customers).values(newCustomer(overrides)).run(),
    ).toThrow(`CHECK constraint failed: ${constraint}`);
  });
});
