import { describe, expect, it } from "bun:test";
import { checkAvailability } from "../src/domain/availability";
import { addMinutes, toMinutes } from "../src/domain/time";
import { MON_TO_FRI, Weekday } from "../src/domain/weekday";

import type { SelectCleaner } from "../src/types";

const anna: SelectCleaner = {
  id: 1,
  name: "Anna Virtanen",
  area: "Kallio",
  workDays: MON_TO_FRI,
  workStart: "08:00",
  workEnd: "16:00",
};

const sariPartTimer: SelectCleaner = {
  ...anna,
  id: 5,
  name: "Sari Mäkinen",
  workDays: [Weekday.Mon, Weekday.Tue, Weekday.Wed],
};

const request = {
  cleaner: anna,
  date: "2027-03-03",
  startTime: "09:00",
  durationMin: 180,
  visits: [],
  absences: [],
};

/** Assume: Anna already has a visit on 3.3. from 09:00 to 12:00. */
const annaBusy9to12 = [
  { cleanerId: 1, date: "2027-03-03", startTime: "09:00", durationMin: 180 },
];

describe("time helpers", () => {
  it("converts HH:MM to minutes after midnight", () => {
    expect(toMinutes("00:00")).toBe(0);
    expect(toMinutes("09:30")).toBe(570);
    expect(toMinutes("18:00")).toBe(1080);
  });

  it("adds minutes to a time", () => {
    expect(addMinutes("09:00", 180)).toBe("12:00");
    expect(addMinutes("13:45", 30)).toBe("14:15");
  });
});

describe("checkAvailability", () => {
  it("is ok inside working hours with nothing booked", () => {
    expect(checkAvailability(request)).toEqual({ ok: true });
  });

  describe("working days", () => {
    it("rejects a day the part-timer does not work", () => {
      expect(
        checkAvailability({
          ...request,
          cleaner: sariPartTimer,
          date: "2027-03-04",
        }),
      ).toEqual({
        ok: false,
        reason: {
          code: "NOT_WORKING_DAY",
          params: { cleanerId: 5, date: "2027-03-04" },
        },
      });
    });

    it("accepts a day the part-timer works", () => {
      expect(checkAvailability({ ...request, cleaner: sariPartTimer })).toEqual(
        { ok: true },
      );
    });
  });

  describe("working hours", () => {
    const outsideHours = {
      ok: false,
      reason: {
        code: "OUTSIDE_HOURS",
        params: { cleanerId: 1, workStart: "08:00", workEnd: "16:00" },
      },
    } as const;

    it("rejects a visit that ends after the cleaner's workday", () => {
      expect(checkAvailability({ ...request, startTime: "14:00" })).toEqual(
        outsideHours,
      ); // 14:00–17:00
    });

    it("rejects a visit that starts before the cleaner's workday", () => {
      expect(checkAvailability({ ...request, startTime: "07:30" })).toEqual(
        outsideHours,
      );
    });

    it("accepts a visit that ends exactly when the workday ends", () => {
      expect(checkAvailability({ ...request, startTime: "13:00" })).toEqual({
        ok: true,
      }); // 13:00–16:00
    });

    it("keeps visits within company hours 08–18 even if the cleaner works longer", () => {
      const earlyBird = { ...anna, workStart: "06:00", workEnd: "20:00" };
      const companyHours = {
        ok: false,
        reason: {
          code: "OUTSIDE_HOURS",
          params: { cleanerId: 1, workStart: "08:00", workEnd: "18:00" },
        },
      } as const;

      expect(
        checkAvailability({
          ...request,
          cleaner: earlyBird,
          startTime: "07:00",
        }),
      ).toEqual(companyHours);
      expect(
        checkAvailability({
          ...request,
          cleaner: earlyBird,
          startTime: "16:00",
        }),
      ).toEqual(companyHours); // 16:00–19:00
    });
  });

  describe("absences", () => {
    const vacation = {
      cleanerId: 1,
      startDate: "2027-03-01",
      endDate: "2027-03-05",
      type: "VACATION" as const,
    };
    const absent = {
      ok: false,
      reason: {
        code: "ABSENT",
        params: {
          cleanerId: 1,
          type: "VACATION",
          startDate: "2027-03-01",
          endDate: "2027-03-05",
        },
      },
    } as const;

    it("rejects a date inside an absence", () => {
      expect(checkAvailability({ ...request, absences: [vacation] })).toEqual(
        absent,
      );
    });

    it("rejects the first and the last day of an absence", () => {
      for (const date of ["2027-03-01", "2027-03-05"]) {
        expect(
          checkAvailability({ ...request, date, absences: [vacation] }),
        ).toEqual(absent);
      }
    });

    it("accepts the day after an absence", () => {
      expect(
        checkAvailability({
          ...request,
          date: "2027-03-08",
          absences: [vacation],
        }),
      ).toEqual({ ok: true });
    });

    it("ignores other cleaners' absences", () => {
      expect(
        checkAvailability({
          ...request,
          absences: [{ ...vacation, cleanerId: 2 }],
        }),
      ).toEqual({ ok: true });
    });
  });

  describe("overlap with a 30 min travel buffer", () => {
    const overlap = {
      ok: false,
      reason: {
        code: "OVERLAP",
        params: {
          cleanerId: 1,
          date: "2027-03-03",
          startTime: "09:00",
          endTime: "12:00",
        },
      },
    } as const;

    it("rejects the same time slot", () => {
      expect(checkAvailability({ ...request, visits: annaBusy9to12 })).toEqual(
        overlap,
      );
    });

    it("rejects a visit starting inside the buffer after another visit", () => {
      expect(
        checkAvailability({
          ...request,
          startTime: "12:15",
          durationMin: 60,
          visits: annaBusy9to12,
        }),
      ).toEqual(overlap);
    });

    it("rejects a visit ending inside the buffer before another visit", () => {
      expect(
        checkAvailability({
          ...request,
          startTime: "08:00",
          durationMin: 45, // ends 08:45, only 15 min before 09:00
          visits: annaBusy9to12,
        }),
      ).toEqual(overlap);
    });

    it("accepts exactly 30 min after another visit", () => {
      expect(
        checkAvailability({
          ...request,
          startTime: "12:30",
          durationMin: 60,
          visits: annaBusy9to12,
        }),
      ).toEqual({ ok: true });
    });

    it("accepts exactly 30 min before another visit", () => {
      const annaBusyAfternoon = [{ ...annaBusy9to12[0]!, startTime: "13:00" }];
      expect(
        checkAvailability({
          ...request,
          startTime: "10:00",
          durationMin: 150, // ends 12:30
          visits: annaBusyAfternoon,
        }),
      ).toEqual({ ok: true });
    });

    it("ignores other cleaners, other dates and unassigned visits", () => {
      const notAnnasThatDay = [
        { ...annaBusy9to12[0]!, cleanerId: 2 },
        { ...annaBusy9to12[0]!, date: "2027-03-04" },
        { ...annaBusy9to12[0]!, cleanerId: null },
      ];
      expect(
        checkAvailability({ ...request, visits: notAnnasThatDay }),
      ).toEqual({ ok: true });
    });
  });

  it("reports the first failing check: a non-working day before an absence", () => {
    const result = checkAvailability({
      ...request,
      cleaner: sariPartTimer,
      date: "2027-03-04",
      absences: [
        {
          cleanerId: 5,
          startDate: "2027-03-01",
          endDate: "2027-03-05",
          type: "SICK",
        },
      ],
    });
    expect(result.ok === false && result.reason.code).toBe("NOT_WORKING_DAY");
  });
});
