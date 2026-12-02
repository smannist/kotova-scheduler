import { and, asc, eq, gte, lte } from "drizzle-orm";
import { absences } from "../schema";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { SelectAbsence, InsertAbsence } from "../../types";

export const listAbsences = (db: BunSQLiteDatabase): SelectAbsence[] =>
  db.select().from(absences).orderBy(asc(absences.startDate)).all();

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

// Func for cleaner's absences that overlap
export const listAbsencesByCleanerIdBetween = (
  db: BunSQLiteDatabase,
  cleanerId: number,
  from: string,
  to: string,
): SelectAbsence[] =>
  db
    .select()
    .from(absences)
    .where(
      and(
        eq(absences.cleanerId, cleanerId),
        lte(absences.startDate, to),
        gte(absences.endDate, from),
      ),
    )
    .orderBy(asc(absences.startDate))
    .all();

export const insertAbsences = (
  db: BunSQLiteDatabase,
  newAbsences: InsertAbsence[],
) => {
  db.insert(absences).values(newAbsences).run();
};
