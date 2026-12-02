import { describe, expect, it } from "bun:test";
import { chooseCleaner } from "../src/domain/assignment";
import { MON_TO_FRI } from "../src/domain/weekday";

import type { SelectCleaner } from "../src/types";

// Pure tests. 3.3.2027 is a Wednesday; its ISO week is Mon 1.3. – Sun 7.3.

const cleaner = (id: number, name: string, area: string): SelectCleaner => ({
  id,
  name,
  area,
  workDays: MON_TO_FRI,
  workStart: "08:00",
  workEnd: "16:00",
});

const anna = cleaner(1, "Anna Virtanen", "Kallio");
const mikko = cleaner(2, "Mikko Laine", "Kallio");
const laura = cleaner(3, "Laura Nieminen", "Espoo keskus");
const kalle = cleaner(9, "Kalle Aho", "Kallio");

const annaOnVacation = [
  {
    cleanerId: 1,
    startDate: "2027-03-01",
    endDate: "2027-03-05",
    type: "VACATION" as const,
  },
];

const annaAbsentReason = {
  code: "ABSENT",
  params: {
    cleanerId: 1,
    type: "VACATION",
    startDate: "2027-03-01",
    endDate: "2027-03-05",
  },
} as const;

const request = {
  preferredCleaner: anna,
  customerArea: "Kallio",
  cleaners: [anna, mikko, laura],
  date: "2027-03-03",
  startTime: "09:00",
  durationMin: 180,
  visits: [],
  absences: [],
};

/** A booked visit that day or another day, far from 09:00–12:00 so it never overlaps. */
const bookedMinutes = (
  cleanerId: number,
  date: string,
  durationMin: number,
) => ({
  cleanerId,
  date,
  startTime: "13:00",
  durationMin,
});

describe("chooseCleaner", () => {
  it("keeps the preferred cleaner when they are free", () => {
    expect(chooseCleaner(request)).toEqual({
      cleanerId: 1,
      status: "OK",
      reasons: [],
    });
  });

  it("picks a substitute from the customer's area and explains why", () => {
    expect(chooseCleaner({ ...request, absences: annaOnVacation })).toEqual({
      cleanerId: 2, // Mikko, Kallio
      status: "SUBSTITUTE",
      reasons: [annaAbsentReason],
    });
  });

  it("prefers the same area even when another area's cleaner is less busy", () => {
    const result = chooseCleaner({
      ...request,
      absences: annaOnVacation,
      visits: [bookedMinutes(2, "2027-03-04", 150)], // Mikko busy Thursday
    });
    expect(result.cleanerId).toBe(2);
  });

  it("uses another area when nobody in the customer's area is free", () => {
    const result = chooseCleaner({
      ...request,
      cleaners: [anna, laura],
      absences: annaOnVacation,
    });
    expect(result).toMatchObject({ cleanerId: 3, status: "SUBSTITUTE" });
  });

  it("among the same area, picks the cleaner with fewer booked minutes that week", () => {
    const result = chooseCleaner({
      ...request,
      cleaners: [anna, mikko, kalle],
      absences: annaOnVacation,
      visits: [bookedMinutes(9, "2027-03-01", 120)], // Kalle 120 min this week
    });
    expect(result.cleanerId).toBe(2); // Mikko, 0 min, though Kalle is first by name
  });

  it("counts only minutes in the same ISO week", () => {
    const result = chooseCleaner({
      ...request,
      cleaners: [anna, mikko, kalle],
      absences: annaOnVacation,
      visits: [
        bookedMinutes(2, "2027-02-26", 300), // Mikko, previous week (Fri): not counted
        bookedMinutes(9, "2027-03-07", 60), // Kalle, this week (Sun): counted
      ],
    });
    expect(result.cleanerId).toBe(2); // Mikko 0 min this week, Kalle 60
  });

  it("breaks a tie by name, in Finnish alphabetical order", () => {
    const result = chooseCleaner({
      ...request,
      cleaners: [anna, mikko, kalle],
      absences: annaOnVacation,
    });
    expect(result.cleanerId).toBe(9); // Kalle Aho before Mikko Laine
  });

  it("is unassigned when nobody is free, keeping the preferred cleaner's reason", () => {
    expect(
      chooseCleaner({
        ...request,
        cleaners: [anna, mikko],
        absences: [
          ...annaOnVacation,
          { ...annaOnVacation[0]!, cleanerId: 2, type: "SICK" as const },
        ],
      }),
    ).toEqual({
      cleanerId: null,
      status: "UNASSIGNED",
      reasons: [annaAbsentReason],
    });
  });

  it("never picks the preferred cleaner as their own substitute", () => {
    const annaBusy = [
      { cleanerId: 1, date: "2027-03-03", startTime: "09:00", durationMin: 60 },
    ];
    const result = chooseCleaner({
      ...request,
      cleaners: [anna],
      visits: annaBusy,
    });
    expect(result).toMatchObject({ cleanerId: null, status: "UNASSIGNED" });
    expect(result.reasons[0]?.code).toBe("OVERLAP");
  });
});
