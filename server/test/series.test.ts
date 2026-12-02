import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { generateSeries } from "../src/domain/series";
import { listAbsences } from "../src/db/repositories/absences";
import { findCleanerById, listCleaners } from "../src/db/repositories/cleaners";
import { listVisits } from "../src/db/repositories/visits";

const seedContext = () => ({
  cleaners: listCleaners(db),
  visits: listVisits(db),
  absences: listAbsences(db),
});

/** Helena Saarinen (Kallio), preferred cleaner Anna, the 20th at 09:00 for 3 h. */
const saarinenRequest = () => ({
  ...seedContext(),
  preferredCleaner: findCleanerById(db, 1)!, // Anna
  customerArea: "Kallio",
  dayOfMonth: 20,
  startTime: "09:00",
  durationMin: 180,
  startMonth: "2026-12",
  months: 6,
});

const summary = (rows: ReturnType<typeof generateSeries>) =>
  rows.map((row) => [
    row.originalDate,
    row.date,
    row.cleanerId,
    row.status,
    row.reasons.map((reason) => reason.code),
  ]);

describe("generateSeries", () => {
  it("schedules six months for a new customer: moves, a vacation substitute and an overlap substitute", () => {
    expect(summary(generateSeries(saarinenRequest()))).toEqual([
      ["2026-12-20", "2026-12-21", 1, "OK", ["WEEKEND"]], // Sun → Mon, Anna
      [null, "2027-01-20", 2, "SUBSTITUTE", ["ABSENT"]], // Anna on vacation -> Mikko
      ["2027-02-20", "2027-02-22", 1, "OK", ["WEEKEND"]], // Sat -> Mon, Anna
      ["2027-03-20", "2027-03-22", 1, "OK", ["WEEKEND"]], // Sat -> Mon, Anna
      [null, "2027-04-20", 2, "SUBSTITUTE", ["OVERLAP"]], // Anna's Tuesday 09–12 -> Mikko
      [null, "2027-05-20", 1, "OK", []], // Thu, Anna
    ]);
  });

  it("keeps both the shift reason and the assignment reason", () => {
    // jouluaatto; Anna is on vacation
    const [row] = generateSeries({
      ...saarinenRequest(),
      dayOfMonth: 24,
      months: 1,
      absences: [
        {
          cleanerId: 1,
          startDate: "2026-12-28",
          endDate: "2026-12-31",
          type: "VACATION",
        },
      ],
    });

    expect(row).toMatchObject({
      originalDate: "2026-12-24",
      date: "2026-12-28",
      cleanerId: 2,
      status: "SUBSTITUTE",
    });
    expect(row!.reasons.map((reason) => reason.code)).toEqual([
      "HOLIDAY",
      "ABSENT",
    ]);
  });

  it("handles month ends: day 31 in January, February and March 2027", () => {
    const rows = generateSeries({
      ...saarinenRequest(),
      dayOfMonth: 31,
      startMonth: "2027-01",
      months: 3,
    });

    expect(rows.map((row) => [row.originalDate, row.date])).toEqual([
      ["2027-01-31", "2027-01-29"], // Sun, month ends -> back to Fri
      ["2027-02-28", "2027-02-26"], // 31 -> 28.2. (Sun) -> back to Fri
      [null, "2027-03-31"], // Wed
    ]);
  });

  it("marks a visit unassigned when nobody can take it", () => {
    // Jari (only cleaner working until 18:00) is sick 15. - 19.2.2027
    const [row] = generateSeries({
      ...seedContext(),
      preferredCleaner: findCleanerById(db, 7)!, // Jari
      customerArea: "Lauttasaari",
      dayOfMonth: 17,
      startTime: "16:00",
      durationMin: 120,
      startMonth: "2027-02",
      months: 1,
    });

    expect(row).toMatchObject({
      date: "2027-02-17",
      cleanerId: null,
      status: "UNASSIGNED",
    });
    expect(row!.reasons.map((reason) => reason.code)).toEqual(["ABSENT"]);
  });

  it("never double-books: a second identical series gets other cleaners", () => {
    const first = generateSeries(saarinenRequest());
    const firstAsBooked = first.map((row) => ({
      cleanerId: row.cleanerId,
      date: row.date,
      startTime: "09:00",
      durationMin: 180,
    }));

    const context = saarinenRequest();
    const second = generateSeries({
      ...context,
      visits: [...context.visits, ...firstAsBooked],
    });

    second.forEach((row, month) => {
      expect(row.status).not.toBe("OK");
      expect(row.cleanerId).not.toBe(first[month]!.cleanerId);
    });
  });

  it("generates one row per month across a year boundary", () => {
    const rows = generateSeries({
      ...saarinenRequest(),
      startMonth: "2026-11",
      months: 3,
    });
    expect(rows.map((row) => row.date.slice(0, 7))).toEqual([
      "2026-11",
      "2026-12",
      "2027-01",
    ]);
  });
});
