import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { Weekday } from "../src/domain/weekday";
import { createEmptyDb } from "./helpers";

import {
  listAbsences,
  listAbsencesByCleanerId,
  listAbsencesByCleanerIdBetween,
} from "../src/db/repositories/absences";

import {
  insertVisits,
  listUnassignedVisits,
  listVisits,
  listVisitsByCleanerId,
  listVisitsByCleanerIdBetween,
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
  setCustomerRegularCleaner,
} from "../src/db/repositories/customers";

import { insertSeries } from "../src/db/repositories/series";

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
  it("lists all customers sorted by last name", () => {
    const lastNames = listCustomers(db).map((customer) => customer.lastName);
    expect(lastNames).toHaveLength(11);
    expect(lastNames).toEqual(
      [...lastNames].sort((a, b) => a.localeCompare(b, "fi")),
    );
  });

  it("finds a customer by id", () => {
    expect(findCustomerById(db, 2)).toMatchObject({
      firstName: "Katja",
      lastName: "Lindholm",
      area: "Kallio",
    });
  });

  it("inserts a customer with default notes and no regular cleaner", () => {
    insertCustomers(db, [
      {
        firstName: "Testi",
        lastName: "Asiakas",
        streetAddress: "Testikatu 1",
        postalCode: "00530",
        city: "Helsinki",
        area: "Kallio",
        squareMeters: 60,
      },
    ]);
    const customer = listCustomers(db).find((c) => c.lastName === "Asiakas");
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

describe("absences in a date range", () => {
  it("includes absences that overlap the range, even by one day", () => {
    // Anna's vacation is 11.-22.1.2027
    expect(
      listAbsencesByCleanerIdBetween(db, 1, "2027-01-22", "2027-01-31"),
    ).toHaveLength(1);
    expect(
      listAbsencesByCleanerIdBetween(db, 1, "2027-01-01", "2027-01-11"),
    ).toHaveLength(1);
  });

  it("leaves out absences outside the range", () => {
    expect(
      listAbsencesByCleanerIdBetween(db, 1, "2027-01-23", "2027-01-31"),
    ).toEqual([]);
  });
});

describe("visits repository", () => {
  it("lists all visits sorted by date", () => {
    const dates = listVisits(db).map((visit) => visit.date);
    expect(dates).toHaveLength(73);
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

describe("visits in a date range and unassigned visits", () => {
  it("lists a cleaner's visits between two dates, inclusive", () => {
    const dates = listVisitsByCleanerIdBetween(
      db,
      1,
      "2027-01-01",
      "2027-01-31",
    ).map((visit) => visit.date);
    expect(dates).toEqual(["2027-01-05", "2027-01-26"]); // Anna's Tuesdays outside her vacation
  });

  it("lists only visits without a cleaner", () => {
    expect(listUnassignedVisits(db)).toEqual([]);

    insertVisits(db, [
      {
        customerId: 2, // Lindholm
        cleanerId: null,
        date: "2027-03-03",
        startTime: "09:00",
        durationMin: 120,
        status: "UNASSIGNED",
      },
    ]);
    expect(listUnassignedVisits(db)).toHaveLength(1);
  });

  it("returns the inserted visits with their new ids", () => {
    const [inserted] = insertVisits(db, [
      {
        customerId: 2, // Lindholm
        cleanerId: 1, // Anna
        date: "2027-03-03",
        startTime: "09:00",
        durationMin: 120,
        status: "OK",
      },
    ]);
    expect(inserted).toMatchObject({ id: 74, reasons: [], originalDate: null });
  });
});

describe("series and regular cleaners", () => {
  it("inserts a series and returns it with its id and creation time", () => {
    const series = insertSeries(db, {
      customerId: 2, // Lindholm
      preferredCleanerId: 1, // Anna
      dayOfMonth: 20,
      startTime: "09:00",
      durationMin: 180,
      startMonth: "2026-12",
      months: 6,
    });
    expect(series.id).toBe(1);
    expect(series.createdAt).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });

  it("sets a customer's regular cleaner", () => {
    setCustomerRegularCleaner(db, 2, 2); // Lindholm -> Mikko
    expect(findCustomerById(db, 2)?.regularCleanerId).toBe(2);
  });
});

describe("maintenance", () => {
  it("counts rows per table", () => {
    expect(countRowsPerTable(db)).toMatchObject({ cleaners: 8, customers: 11 });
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
