import { listAbsencesByCleanerIdBetween } from "../db/repositories/absences";
import { listVisitsByCleanerIdBetween } from "../db/repositories/visits";
import { daysOfMonth } from "../domain/dates";
import { requireCleaner } from "./notFound";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

// A cleaner's visits and absences in a "YYYY-MM" month.
export const getCleanerSchedule = (
  db: BunSQLiteDatabase,
  cleanerId: number,
  month: string,
) => {
  requireCleaner(db, cleanerId);
  const days = daysOfMonth(month);
  const [firstDay, lastDay] = [days[0]!, days.at(-1)!];

  return {
    visits: listVisitsByCleanerIdBetween(db, cleanerId, firstDay, lastDay),
    absences: listAbsencesByCleanerIdBetween(db, cleanerId, firstDay, lastDay),
  };
};
