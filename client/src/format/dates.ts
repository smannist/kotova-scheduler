// ISO dates ("2026-12-21") are read and formatted in UTC, so the browser's
// timezone can never move a date to the previous or next day.

const LOCALE = "fi-FI";

const weekdayAndDate = new Intl.DateTimeFormat(LOCALE, {
  weekday: "short",
  day: "numeric",
  month: "numeric",
  timeZone: "UTC",
});

const weekdayAndFullDate = new Intl.DateTimeFormat(LOCALE, {
  weekday: "short",
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const dayAndMonth = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "numeric",
  timeZone: "UTC",
});

const monthAndYear = new Intl.DateTimeFormat(LOCALE, {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Today is the one date read in the browser's own timezone: it is "now" for the planner.
// Weekday and date are formatted apart, since together fi-FI says "keskiviikkona"
const longWeekday = new Intl.DateTimeFormat(LOCALE, { weekday: "long" });
const fullDate = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

const toUtcDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// Position in a Monday-first week: "2026-12-21" (Monday) -> 0, Sunday -> 6
export const weekdayIndex = (isoDate: string) =>
  (toUtcDate(isoDate).getUTCDay() + 6) % 7;

// "2026-12-21" -> "ma 21.12."
export const formatDate = (isoDate: string) =>
  weekdayAndDate.format(toUtcDate(isoDate));

// "2027-01-04" -> "ma 4.1.2027", for lists that cross a new year
export const formatDateWithYear = (isoDate: string) =>
  weekdayAndFullDate.format(toUtcDate(isoDate));

// "2027-01-11", "2027-01-22" -> "11.1.–22.1."
export const formatDateRange = (startDate: string, endDate: string) =>
  `${dayAndMonth.format(toUtcDate(startDate))}–${dayAndMonth.format(toUtcDate(endDate))}`;

// "09:00" -> "9.00"
export const formatTime = (time: string) => {
  const [hours = "", minutes = ""] = time.split(":");
  return `${Number(hours)}.${minutes}`;
};

// "09:00", 180 -> "9.00–12.00"
export const formatTimeRange = (startTime: string, durationMin: number) => {
  const endMinutes = toMinutes(startTime) + durationMin;
  const endTime = `${Math.floor(endMinutes / 60)}:${String(endMinutes % 60).padStart(2, "0")}`;
  return `${formatTime(startTime)}–${formatTime(endTime)}`;
};

// 90 -> "1,5 h"
export const formatDuration = (durationMin: number) =>
  `${(durationMin / 60).toLocaleString(LOCALE)} h`;

// "2026-12" -> "joulukuu 2026"
export const formatMonth = (month: string) =>
  monthAndYear.format(toUtcDate(`${month}-01`));

// 'count' consecutive "YYYY-MM" months starting from 'firstMonth'
export const monthsFrom = (firstMonth: string, count: number) => {
  const [year = 0, month = 1] = firstMonth.split("-").map(Number);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 + index, 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
};

// "keskiviikko 2.12.2026"
export const formatToday = () => {
  const today = new Date();
  return `${longWeekday.format(today)} ${fullDate.format(today)}`;
};
