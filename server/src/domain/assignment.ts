import { checkAvailability } from "./availability";
import { isSameISOWeek, parseISO } from "date-fns";

import type { AbsencePeriod, BookedVisit } from "./availability";
import type { Reason, SelectCleaner, SelectVisit } from "../types";

const bookedMinutesInWeek = (
  visits: BookedVisit[],
  cleanerId: number,
  date: string,
) =>
  visits
    .filter(
      (visit) =>
        visit.cleanerId === cleanerId &&
        isSameISOWeek(parseISO(visit.date), parseISO(date)),
    )
    .reduce((total, visit) => total + visit.durationMin, 0);

/**
 * Picks who cleans one visit: the preferred cleaner if free, otherwise the best
 * free substitute (same area as the customer, then fewest booked minutes that
 * week, then name), otherwise nobody. Reasons explain why the preferred cleaner
 * could not come.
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

  const ranked = cleaners
    .filter((c) => c.id !== preferredCleaner.id && isFree(c).ok)
    .map((c) => ({
      cleaner: c,
      sameArea: c.area === customerArea,
      weekMinutes: bookedMinutesInWeek(visits, c.id, date),
    }))
    .sort(
      (a, b) =>
        Number(b.sameArea) - Number(a.sameArea) ||
        a.weekMinutes - b.weekMinutes ||
        a.cleaner.name.localeCompare(b.cleaner.name, "fi"),
    );

  const substitute = ranked[0]?.cleaner;

  return substitute
    ? {
        cleanerId: substitute.id,
        status: "SUBSTITUTE",
        reasons: [preferred.reason],
      }
    : { cleanerId: null, status: "UNASSIGNED", reasons: [preferred.reason] };
};
