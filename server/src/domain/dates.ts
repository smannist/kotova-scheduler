import Holidays from "date-holidays";

import { MON_TO_FRI, weekdayOf } from "./weekday";

import type { Reason } from "../types";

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

// Monday to Friday and not a holiday
export const isWorkingDay = (date: string, holidays: Map<string, string>) =>
  MON_TO_FRI.includes(weekdayOf(date)) && !holidays.has(date);

// The given day of a "YYYY-MM" month, or the month's last day if it is shorter
export const targetDateForMonth = (dayOfMonth: number, month: string) => {
  const yearMonth = Temporal.PlainYearMonth.from(month);
  const day = Math.min(dayOfMonth, yearMonth.daysInMonth);
  return yearMonth.toPlainDate({ day }).toString();
};

// Every date of a "YYYY-MM" month, e.g. "2027-02" -> ["2027-02-01", …, "2027-02-28"]
export const daysOfMonth = (month: string) => {
  const yearMonth = Temporal.PlainYearMonth.from(month);
  return Array.from({ length: yearMonth.daysInMonth }, (_, index) =>
    yearMonth.toPlainDate({ day: index + 1 }).toString(),
  );
};

// Why a date is not a working day, a holiday is named even when it falls on a weekend
const nonWorkingDayReason = (
  date: string,
  holidays: Map<string, string>,
): Reason => {
  const holidayName = holidays.get(date);
  return holidayName
    ? { code: "HOLIDAY", params: { date, name: holidayName } }
    : { code: "WEEKEND", params: { date } };
};

// Steps day by day (+1 or -1) from 'date' and returns the first working day in the same month
const findWorkingDayInMonth = (
  date: string,
  holidays: Map<string, string>,
  step: 1 | -1,
): string | undefined => {
  const start = Temporal.PlainDate.from(date);
  for (
    let day = start.add({ days: step });
    day.month === start.month;
    day = day.add({ days: step })
  ) {
    if (isWorkingDay(day.toString(), holidays)) return day.toString();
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
