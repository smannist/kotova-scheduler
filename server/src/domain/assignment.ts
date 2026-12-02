import { checkAvailability } from "./availability";

import type { AbsencePeriod, BookedVisit } from "./availability";
import type { Reason, SelectCleaner, SelectVisit } from "../types";

// ISO week of a date, e.g. "2027-01-03" -> "2026-W53"
const isoWeekOf = (date: string) => {
  const day = Temporal.PlainDate.from(date);
  return `${day.yearOfWeek}-W${day.weekOfYear}`;
};

const bookedMinutesInWeek = (
  visits: BookedVisit[],
  cleanerId: number,
  date: string,
) => {
  const week = isoWeekOf(date);
  return visits
    .filter(
      (visit) =>
        visit.cleanerId === cleanerId && isoWeekOf(visit.date) === week,
    )
    .reduce((total, visit) => total + visit.durationMin, 0);
};

// Rank best candidates first: same area as the customer, fewest booked minutes that week, then name.
export const rankCleaners = ({
  cleaners,
  customerArea,
  date,
  visits,
}: {
  cleaners: SelectCleaner[];
  customerArea: string;
  date: string;
  visits: BookedVisit[];
}): SelectCleaner[] =>
  cleaners
    .map((cleaner) => ({
      cleaner,
      sameArea: cleaner.area === customerArea,
      weekMinutes: bookedMinutesInWeek(visits, cleaner.id, date),
    }))
    .sort(
      (a, b) =>
        Number(b.sameArea) - Number(a.sameArea) ||
        a.weekMinutes - b.weekMinutes ||
        a.cleaner.name.localeCompare(b.cleaner.name, "fi"),
    )
    .map(({ cleaner }) => cleaner);

/**
 * Picks who cleans one visit: the preferred cleaner if free, otherwise the
 * best-ranked free substitute. If no one is free, the visit is left
 * UNASSIGNED for the planner to handle. Reasons explain why the preferred
 * cleaner could not come.
 */
export const chooseCleaner = ({
  preferredCleaner,
  customerArea,
  cleaners,
  date,
  startTime,
  durationMin,
  visits,
  absences,
}: {
  preferredCleaner: SelectCleaner;
  customerArea: string;
  cleaners: SelectCleaner[];
  date: string;
  startTime: string;
  durationMin: number;
  visits: BookedVisit[];
  absences: AbsencePeriod[];
}): {
  cleanerId: number | null;
  status: SelectVisit["status"];
  reasons: Reason[];
} => {
  const isFree = (cleaner: SelectCleaner) =>
    checkAvailability({
      cleaner,
      date,
      startTime,
      durationMin,
      visits,
      absences,
    });

  const preferred = isFree(preferredCleaner);
  if (preferred.ok) {
    return { cleanerId: preferredCleaner.id, status: "OK", reasons: [] };
  }

  const freeOthers = cleaners.filter(
    (cleaner) => cleaner.id !== preferredCleaner.id && isFree(cleaner).ok,
  );
  const [substitute] = rankCleaners({
    cleaners: freeOthers,
    customerArea,
    date,
    visits,
  });

  return substitute
    ? {
        cleanerId: substitute.id,
        status: "SUBSTITUTE",
        reasons: [preferred.reason],
      }
    : { cleanerId: null, status: "UNASSIGNED", reasons: [preferred.reason] };
};
