import { asc, eq } from "drizzle-orm";
import { absences } from "../schema";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { SelectAbsence, InsertAbsence } from "../../types";

export const listAbsencesByCleanerId = (
  db: BunSQLiteDatabase,
  cleanerId: number,
): SelectAbsence[] =>
  db
    .select()
    .from(absences)
    .where(eq(absences.cleanerId, cleanerId))
    .orderBy(asc(absences.startDate))
    .all();

export const insertAbsences = (
  db: BunSQLiteDatabase,
  newAbsences: InsertAbsence[],
) => {
  db.insert(absences).values(newAbsences).run();
};
