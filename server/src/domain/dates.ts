import Holidays from "date-holidays";

import { MON_TO_FRI, weekdayOf } from "./weekday";

import {
  addDays,
  format,
  getDaysInMonth,
  isSameMonth,
  parseISO,
  setDate,
} from "date-fns";

import type { Reason } from "../types";

// All dates are ISO date-only strings ("2026-12-20"). They are parsed as local
// midnight and formatted back, never converted to UTC timestamps.

const toIsoDate = (date: Date) => format(date, "yyyy-MM-dd");

/**
 * Finnish holidays keyed by ISO date to Finnish name.
 * "public" = official holidays; "bank" = jouluaatto, juhannusaatto, etc.
 */
export const buildHolidayMap = (years: number[]): Map<string, string> => {
  const finland = new Holidays("FI");
  const holidays = new Map<string, string>();

  for (const year of years) {
    for (const holiday of finland.getHolidays(year)) {
      if (holiday.type === "public" || holiday.type === "bank") {
        holidays.set(holiday.date.slice(0, 10), holiday.name);
      }
    }
  }

  return holidays;
};

/** Monday to Friday and not a holiday. */
export const isWorkingDay = (date: string, holidays: Map<string, string>) =>
  MON_TO_FRI.includes(weekdayOf(date)) && !holidays.has(date);

/** The given day of a "YYYY-MM" month, or the month's last day if it is shorter. */
export const targetDateForMonth = (dayOfMonth: number, month: string) => {
  const firstDay = parseISO(`${month}-01`);
  const day = Math.min(dayOfMonth, getDaysInMonth(firstDay));
  return toIsoDate(setDate(firstDay, day));
};

/** Why a date is not a working day. A holiday is named even when it falls on a weekend. */
const nonWorkingDayReason = (
  date: string,
  holidays: Map<string, string>,
): Reason => {
  const holidayName = holidays.get(date);
  return holidayName
    ? { code: "HOLIDAY", params: { date, name: holidayName } }
    : { code: "WEEKEND", params: { date } };
};

/** Steps day by day (+1 or -1) from `date` and returns the first working day in the same month. */
const findWorkingDayInMonth = (
  date: string,
  holidays: Map<string, string>,
  step: 1 | -1,
): string | undefined => {
  const start = parseISO(date);
  for (
    let day = addDays(start, step);
    isSameMonth(day, start);
    day = addDays(day, step)
  ) {
    if (isWorkingDay(toIsoDate(day), holidays)) return toIsoDate(day);
  }
  return undefined;
};

/**
 * Moves a non-working date to the next working day in the same month, or, if
 * none is left, back to the previous one. Uses only the calendar; cleaner
 * availability is checked separately, so a shift never changes the cleaner.
 */
export const shiftToWorkingDay = (
  date: string,
  holidays: Map<string, string>,
): { date: string; originalDate: string | null; reasons: Reason[] } => {
  if (isWorkingDay(date, holidays)) {
    return { date, originalDate: null, reasons: [] };
  }

  const reason = nonWorkingDayReason(date, holidays);

  const forward = findWorkingDayInMonth(date, holidays, 1);
  if (forward) {
    return { date: forward, originalDate: date, reasons: [reason] };
  }

  // Every month has working days, so searching backward always finds one.
  const backward = findWorkingDayInMonth(date, holidays, -1)!;

  return {
    date: backward,
    originalDate: date,
    reasons: [reason, { code: "END_OF_MONTH_BACKWARD" }],
  };
};
