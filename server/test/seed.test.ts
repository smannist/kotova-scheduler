import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { Weekday } from "../src/domain/weekday";
import { listAbsencesByCleanerId } from "../src/db/repositories/absences";
import { listVisitsByCleanerId } from "../src/db/repositories/visits";
import { resetAndSeed, seedIfEmpty } from "../src/db/seed";
import { findCleanerById } from "../src/db/repositories/cleaners";
import { findCustomerById } from "../src/db/repositories/customers";
import { createEmptyDb } from "./helpers";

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
    expect(counts.customers).toBe(12);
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

  it("gives regular customers their own cleaner and leaves the new customer without one", () => {
    const lindholm = findCustomerById(db, 2);
    const saarinen = findCustomerById(db, 1);

    expect(lindholm?.regularCleanerId).toBe(1); // Anna
    expect(saarinen?.regularCleanerId).toBeNull();
  });
});
