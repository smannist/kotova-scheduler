import { describe, expect, it } from "bun:test";

import {
  buildHolidayMap,
  daysOfMonth,
  isWorkingDay,
  shiftToWorkingDay,
  targetDateForMonth,
} from "../src/domain/dates";

const holidays = buildHolidayMap([2026, 2027, 2028]);

describe("buildHolidayMap", () => {
  it("contains Finnish public holidays", () => {
    expect(holidays.get("2026-12-25")).toBe("joulupäivä");
    expect(holidays.get("2027-01-06")).toBe("loppiainen");
    expect(holidays.get("2027-03-26")).toBe("pitkäperjantai");
    expect(holidays.get("2027-03-29")).toBe("toinen pääsiäispäivä");
    expect(holidays.get("2027-05-06")).toBe("helatorstai");
  });

  it("contains bank holidays when businesses are closed", () => {
    expect(holidays.get("2026-12-24")).toBe("jouluaatto");
    expect(holidays.get("2027-06-25")).toBe("juhannusaatto");
    expect(holidays.get("2026-12-31")).toBe("Uudenvuodenaatto");
  });

  it("leaves out observances such as Mother's Day", () => {
    expect(holidays.has("2027-05-09")).toBe(false);
  });

  it("does not contain ordinary days", () => {
    expect(holidays.has("2027-05-20")).toBe(false);
  });
});

describe("isWorkingDay", () => {
  it("is true for an ordinary weekday", () => {
    expect(isWorkingDay("2027-05-20", holidays)).toBe(true); // Thu
  });

  it("is false on weekends", () => {
    expect(isWorkingDay("2026-12-19", holidays)).toBe(false); // Sat
    expect(isWorkingDay("2026-12-20", holidays)).toBe(false); // Sun
  });

  it("is false on a weekday holiday", () => {
    expect(isWorkingDay("2027-01-06", holidays)).toBe(false); // Wed, loppiainen
    expect(isWorkingDay("2027-06-25", holidays)).toBe(false); // Fri, juhannusaatto
  });
});

describe("daysOfMonth", () => {
  it("lists every date of the month", () => {
    const days = daysOfMonth("2027-02");
    expect(days).toHaveLength(28);
    expect(days[0]).toBe("2027-02-01");
    expect(days.at(-1)).toBe("2027-02-28");
  });
});

describe("targetDateForMonth", () => {
  it("uses the day of month as is when the month has it", () => {
    expect(targetDateForMonth(20, "2026-12")).toBe("2026-12-20");
    expect(targetDateForMonth(1, "2027-01")).toBe("2027-01-01");
  });

  it("uses the last day when the month is shorter", () => {
    expect(targetDateForMonth(31, "2027-04")).toBe("2027-04-30");
    expect(targetDateForMonth(31, "2027-02")).toBe("2027-02-28");
    expect(targetDateForMonth(30, "2027-02")).toBe("2027-02-28");
  });

  it("handles leap years", () => {
    expect(targetDateForMonth(31, "2028-02")).toBe("2028-02-29");
  });
});

describe("shiftToWorkingDay", () => {
  it("keeps a working day unchanged", () => {
    expect(shiftToWorkingDay("2027-05-20", holidays)).toEqual({
      date: "2027-05-20",
      originalDate: null,
      reasons: [],
    });
  });

  it("moves a Sunday to the next Monday", () => {
    expect(shiftToWorkingDay("2026-12-20", holidays)).toEqual({
      date: "2026-12-21",
      originalDate: "2026-12-20",
      reasons: [{ code: "WEEKEND", params: { date: "2026-12-20" } }],
    });
  });

  it("skips a chain of holidays and a weekend (24.12. to 28.12.)", () => {
    expect(shiftToWorkingDay("2026-12-24", holidays)).toEqual({
      date: "2026-12-28",
      originalDate: "2026-12-24",
      reasons: [
        { code: "HOLIDAY", params: { date: "2026-12-24", name: "jouluaatto" } },
      ],
    });
  });

  it("skips Easter (pitkäperjantai 26.3. to tiistai 30.3.)", () => {
    expect(shiftToWorkingDay("2027-03-26", holidays)).toEqual({
      date: "2027-03-30",
      originalDate: "2027-03-26",
      reasons: [
        {
          code: "HOLIDAY",
          params: { date: "2027-03-26", name: "pitkäperjantai" },
        },
      ],
    });
  });

  it("names the holiday when a holiday falls on a weekend", () => {
    // tapaninpäivä
    expect(shiftToWorkingDay("2026-12-26", holidays).reasons).toEqual([
      { code: "HOLIDAY", params: { date: "2026-12-26", name: "tapaninpäivä" } },
    ]);
  });

  it("moves backward when no working day is left in the month (28.2.2027 to 26.2.)", () => {
    expect(shiftToWorkingDay("2027-02-28", holidays)).toEqual({
      date: "2027-02-26",
      originalDate: "2027-02-28",
      reasons: [
        { code: "WEEKEND", params: { date: "2027-02-28" } },
        { code: "END_OF_MONTH_BACKWARD" },
      ],
    });
  });

  it("moves New Year's Eve back to 30.12. because the month ends", () => {
    expect(shiftToWorkingDay("2026-12-31", holidays)).toEqual({
      date: "2026-12-30",
      originalDate: "2026-12-31",
      reasons: [
        {
          code: "HOLIDAY",
          params: { date: "2026-12-31", name: "Uudenvuodenaatto" },
        },
        { code: "END_OF_MONTH_BACKWARD" },
      ],
    });
  });

  it("never leaves the month, even across a year boundary", () => {
    const shifted = shiftToWorkingDay("2026-12-31", holidays);
    expect(shifted.date.startsWith("2026-12")).toBe(true);
  });
});
