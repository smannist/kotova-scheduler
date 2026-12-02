import { describe, expect, it } from "bun:test";
import { findFreeSlots } from "../src/domain/slots";
import { MON_TO_FRI } from "../src/domain/weekday";

import type { SelectCleaner } from "../src/types";

const cleaner = (id: number, name: string): SelectCleaner => ({
  id,
  name,
  area: "Kallio",
  workDays: MON_TO_FRI,
  workStart: "08:00",
  workEnd: "16:00",
});

const anna = cleaner(1, "Anna Virtanen");
const mikko = cleaner(2, "Mikko Laine");

const request = {
  month: "2027-03",
  area: "Kallio",
  durationMin: 180,
  cleaners: [anna],
  visits: [],
  absences: [],
};

const dayOf = (days: ReturnType<typeof findFreeSlots>, date: string) =>
  days.find((day) => day.date === date)!;

describe("findFreeSlots", () => {
  it("returns one entry per day of the month", () => {
    expect(findFreeSlots(request)).toHaveLength(31);
  });

  it("marks weekends and holidays closed", () => {
    const days = findFreeSlots(request);
    for (const date of ["2027-03-06", "2027-03-07", "2027-03-26"]) {
      expect(dayOf(days, date)).toEqual({ date, status: "CLOSED", slots: [] });
    }
  });

  it("offers every 30 min start that fits the working hours", () => {
    const day = dayOf(findFreeSlots(request), "2027-03-03");
    expect(day.status).toBe("FREE");
    expect(day.slots.map((slot) => slot.startTime)).toEqual([
      "08:00",
      "08:30",
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
      "12:30",
      "13:00",
    ]); // 13:00 + 3 h = 16:00
  });

  it("is FEW when only one or two starts are left", () => {
    const annaBusy9to12 = [
      {
        cleanerId: 1,
        date: "2027-03-03",
        startTime: "09:00",
        durationMin: 180,
      },
    ];
    const day = dayOf(
      findFreeSlots({ ...request, visits: annaBusy9to12 }),
      "2027-03-03",
    );
    expect(day.status).toBe("FEW");
    expect(day.slots.map((slot) => slot.startTime)).toEqual(["12:30", "13:00"]);
  });

  it("is NONE when the cleaner is absent", () => {
    const annaSick = [
      {
        cleanerId: 1,
        startDate: "2027-03-03",
        endDate: "2027-03-03",
        type: "SICK" as const,
      },
    ];
    expect(
      dayOf(findFreeSlots({ ...request, absences: annaSick }), "2027-03-03"),
    ).toEqual({ date: "2027-03-03", status: "NONE", slots: [] });
  });

  it("offers each start time once, with the best-ranked free cleaner", () => {
    const annaBusyThisWeek = [
      {
        cleanerId: 1,
        date: "2027-03-01",
        startTime: "08:00",
        durationMin: 120,
      },
    ];
    const day = dayOf(
      findFreeSlots({
        ...request,
        cleaners: [anna, mikko],
        visits: annaBusyThisWeek,
      }),
      "2027-03-03",
    );
    expect(day.slots).toHaveLength(11);
    expect(day.slots.every((slot) => slot.cleanerId === 2)).toBe(true); // Mikko: fewer minutes
  });
});
