import { describe, expect, it } from "bun:test";
import { Weekday } from "../src/domain/weekday";
import { getISODay, parseISO } from "date-fns";

describe("Weekday", () => {
  it("matches getISODay for every day of a known week", () => {
    const week = [
      ["2026-11-30", Weekday.Mon],
      ["2026-12-01", Weekday.Tue],
      ["2026-12-02", Weekday.Wed],
      ["2026-12-03", Weekday.Thu],
      ["2026-12-04", Weekday.Fri],
      ["2026-12-05", Weekday.Sat],
      ["2026-12-06", Weekday.Sun],
    ] as const;

    for (const [date, weekday] of week) {
      expect(getISODay(parseISO(date))).toBe(weekday);
    }
  });
});
