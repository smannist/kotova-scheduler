import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { Weekday } from "../src/domain/weekday";
import { listAbsencesByCleanerId } from "../src/db/repositories/absences";
import { resetAndSeed, seedIfEmpty } from "../src/db/seed";
import { findCleanerById } from "../src/db/repositories/cleaners";
import { createEmptyDb } from "./helpers";

import {
  findCustomerById,
  listCustomers,
} from "../src/db/repositories/customers";

import {
  listVisitsByCleanerId,
  listVisitsByCustomerId,
} from "../src/db/repositories/visits";

import {
  countRowsPerTable,
  deleteAllRows,
} from "../src/db/repositories/maintenance";

describe("seed", () => {
  it("seeds an empty database once", () => {
    const emptyDb = createEmptyDb();
    expect(seedIfEmpty(emptyDb)).toBe(true);
    expect(seedIfEmpty(emptyDb)).toBe(false);

    const counts = countRowsPerTable(emptyDb);
    expect(counts.cleaners).toBe(8);
    expect(counts.customers).toBe(11);
    expect(counts.absences).toBe(3);
    expect(counts.series).toBe(0);
    expect(counts.visits).toBeGreaterThan(20);
  });

  it("reset restores the same data after everything was deleted", () => {
    const before = countRowsPerTable(db);

    deleteAllRows(db);
    resetAndSeed(db);

    expect(countRowsPerTable(db)).toEqual(before);
  });

  it("stores JSON columns as real arrays", () => {
    const sari = findCleanerById(db, 5);
    expect(sari?.workDays).toEqual([Weekday.Mon, Weekday.Tue, Weekday.Wed]);
  });

  it("has no visits for Anna during her vacation", () => {
    const [vacation] = listAbsencesByCleanerId(db, 1); // Anna
    const annaVisits = listVisitsByCleanerId(db, 1); // Anna

    expect(vacation).toMatchObject({
      startDate: "2027-01-11",
      endDate: "2027-01-22",
      type: "VACATION",
    });
    expect(annaVisits.length).toBeGreaterThan(0);
    for (const visit of annaVisits) {
      const duringVacation =
        visit.date >= vacation!.startDate && visit.date <= vacation!.endDate;
      expect(duringVacation).toBe(false);
    }
  });

  it("gives every customer their own cleaner, so new customers are added in the demo", () => {
    expect(findCustomerById(db, 2)?.regularCleanerId).toBe(1); // Lindholm -> Anna
    expect(
      listCustomers(db).every((customer) => customer.regularCleanerId !== null),
    ).toBe(true);
  });

  it("marks a visit by someone else than the regular cleaner as a substitute", () => {
    const lindholmVisits = listVisitsByCustomerId(db, 2); // Lindholm, regular Anna
    const byMikko = lindholmVisits.filter((visit) => visit.cleanerId === 2);

    expect(byMikko).toHaveLength(1);
    expect(byMikko[0]?.status).toBe("SUBSTITUTE");
    expect(
      lindholmVisits
        .filter((visit) => visit.cleanerId === 1)
        .every((visit) => visit.status === "OK"),
    ).toBe(true);
  });
});
