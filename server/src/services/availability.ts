import { listAbsences } from "../db/repositories/absences";
import { listCleaners } from "../db/repositories/cleaners";
import { listVisits } from "../db/repositories/visits";
import { findFreeSlots } from "../domain/slots";
import { requireCleaner } from "./notFound";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

// Free start times per day of the month for an area's cleaners, or for one cleaner.
export const getAvailability = (
  db: BunSQLiteDatabase,
  {
    area,
    month,
    durationMin,
    cleanerId,
  }: { area: string; month: string; durationMin: number; cleanerId?: number },
) => {
  const candidates =
    cleanerId === undefined
      ? listCleaners(db).filter((cleaner) => cleaner.area === area)
      : [requireCleaner(db, cleanerId)];

  return findFreeSlots({
    month,
    area,
    durationMin,
    cleaners: candidates,
    visits: listVisits(db),
    absences: listAbsences(db),
  });
};
