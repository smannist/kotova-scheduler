import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { Weekday } from "../src/domain/weekday";
import { createEmptyDb } from "./helpers";

import {
  listAbsences,
  listAbsencesByCleanerId,
} from "../src/db/repositories/absences";

import {
  listVisits,
  listVisitsByCleanerId,
} from "../src/db/repositories/visits";

import {
  findCleanerById,
  insertCleaners,
  listCleaners,
} from "../src/db/repositories/cleaners";

import {
  findCustomerById,
  insertCustomers,
  listCustomers,
} from "../src/db/repositories/customers";

import {
  countRowsPerTable,
  deleteAllRows,
  isDatabaseEmpty,
} from "../src/db/repositories/maintenance";

describe("cleaners repository", () => {
  it("lists all cleaners sorted by name", () => {
    const names = listCleaners(db).map((cleaner) => cleaner.name);
    expect(names).toHaveLength(8);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "fi")));
  });

  it("finds a cleaner by id", () => {
    expect(findCleanerById(db, 1)).toMatchObject({
      name: "Anna Virtanen",
      area: "Kallio",
    });
  });

  it("inserts cleaners with a generated id", () => {
    insertCleaners(db, [
      {
        name: "Testi Siivooja",
        area: "Kallio",
        workDays: [Weekday.Mon, Weekday.Tue],
        workStart: "08:00",
        workEnd: "12:00",
      },
    ]);
    expect(listCleaners(db)).toContainEqual(
      expect.objectContaining({ id: 9, name: "Testi Siivooja" }),
    );
  });

  it("returns undefined for a missing cleaner", () => {
    expect(findCleanerById(db, 9999)).toBeUndefined();
  });
});

describe("customers repository", () => {
  it("lists all customers sorted by name", () => {
    const names = listCustomers(db).map((customer) => customer.name);
    expect(names).toHaveLength(12);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "fi")));
  });

  it("finds a customer by id", () => {
    expect(findCustomerById(db, 1)).toMatchObject({
      name: "Helena Saarinen",
      area: "Kallio",
    });
  });

  it("inserts a customer with default notes and no regular cleaner", () => {
    insertCustomers(db, [{ name: "Testi Asiakas", area: "Kallio" }]);
    const customer = listCustomers(db).find((c) => c.name === "Testi Asiakas");
    expect(customer).toMatchObject({ notes: "", regularCleanerId: null });
  });

  it("returns undefined for a missing customer", () => {
    expect(findCustomerById(db, 9999)).toBeUndefined();
  });
});

describe("absences repository", () => {
  it("lists all absences sorted by start date", () => {
    const startDates = listAbsences(db).map((absence) => absence.startDate);
    expect(startDates).toHaveLength(3);
    expect(startDates).toEqual([...startDates].sort());
  });

  it("lists only the given cleaner's absences", () => {
    const jariAbsences = listAbsencesByCleanerId(db, 7); // Jari
    expect(jariAbsences).toHaveLength(1);
    expect(jariAbsences[0]).toMatchObject({
      cleanerId: 7, // Jari
      type: "SICK",
    });
  });

  it("returns an empty list for a cleaner without absences", () => {
    expect(listAbsencesByCleanerId(db, 2)).toEqual([]); // Mikko
  });
});

describe("visits repository", () => {
  it("lists all visits sorted by date", () => {
    const dates = listVisits(db).map((visit) => visit.date);
    expect(dates).toHaveLength(42);
    expect(dates).toEqual([...dates].sort());
  });

  it("lists only the given cleaner's visits, sorted by date and time", () => {
    const annaVisits = listVisitsByCleanerId(db, 1); // Anna
    const dates = annaVisits.map((visit) => visit.date);

    expect(annaVisits.length).toBeGreaterThan(0);
    expect(
      annaVisits.every((visit) => visit.cleanerId === 1), // Anna
    ).toBe(true);
    expect(dates).toEqual([...dates].sort());
  });
});

describe("maintenance", () => {
  it("counts rows per table", () => {
    expect(countRowsPerTable(db)).toMatchObject({ cleaners: 8, customers: 12 });
  });

  it("is not empty when only a single table has rows", () => {
    const emptyDb = createEmptyDb();
    expect(isDatabaseEmpty(emptyDb)).toBe(true);

    insertCleaners(emptyDb, [
      {
        name: "Testi Siivooja",
        area: "Kallio",
        workDays: [Weekday.Mon],
        workStart: "08:00",
        workEnd: "16:00",
      },
    ]);
    expect(isDatabaseEmpty(emptyDb)).toBe(false);
  });

  it("deletes all rows, after which the database is empty", () => {
    expect(isDatabaseEmpty(db)).toBe(false);
    deleteAllRows(db);
    expect(isDatabaseEmpty(db)).toBe(true);
    expect(
      Object.values(countRowsPerTable(db)).every((rowCount) => rowCount === 0),
    ).toBe(true);
  });
});
