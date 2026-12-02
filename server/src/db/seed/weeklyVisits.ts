import type { InsertAbsence } from "../../types";
import type { SeedVisit, SeedWeeklyVisit } from "./types";

// Checks if the cleaner is absent on the given dates
const isCleanerAbsent = (
  absences: InsertAbsence[],
  cleanerId: number,
  date: string,
) =>
  absences.some(
    (absence) =>
      absence.cleanerId === cleanerId &&
      absence.startDate <= date &&
      date <= absence.endDate,
  );

// Expands a weekly visit into one visit per week, skipping weeks the cleaner is absent
export const expandWeeklyVisit = (
  { firstDate, lastDate, ...visit }: SeedWeeklyVisit,
  absences: InsertAbsence[],
): SeedVisit[] => {
  const result: SeedVisit[] = [];

  for (
    let day = Temporal.PlainDate.from(firstDate);
    day.toString() <= lastDate;
    day = day.add({ weeks: 1 })
  ) {
    const date = day.toString();
    if (!isCleanerAbsent(absences, visit.cleanerId, date)) {
      result.push({ ...visit, date });
    }
  }

  return result;
};
