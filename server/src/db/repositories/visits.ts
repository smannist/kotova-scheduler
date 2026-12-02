import { asc, eq } from "drizzle-orm";
import { visits } from "../schema";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { InsertVisit, SelectVisit } from "../../types";

export const listVisits = (db: BunSQLiteDatabase): SelectVisit[] =>
  db
    .select()
    .from(visits)
    .orderBy(asc(visits.date), asc(visits.startTime))
    .all();

export const listVisitsByCleanerId = (
  db: BunSQLiteDatabase,
  cleanerId: number,
): SelectVisit[] =>
  db
    .select()
    .from(visits)
    .where(eq(visits.cleanerId, cleanerId))
    .orderBy(asc(visits.date), asc(visits.startTime))
    .all();

export const insertVisits = (
  db: BunSQLiteDatabase,
  newVisits: InsertVisit[],
) => {
  db.insert(visits).values(newVisits).run();
};
