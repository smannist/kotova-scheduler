import { and, asc, between, eq } from "drizzle-orm";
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

export const listVisitsByCustomerId = (
  db: BunSQLiteDatabase,
  customerId: number,
): SelectVisit[] =>
  db
    .select()
    .from(visits)
    .where(eq(visits.customerId, customerId))
    .orderBy(asc(visits.date), asc(visits.startTime))
    .all();

// A list of cleaners vists -> from (a place) to (a place)
export const listVisitsByCleanerIdBetween = (
  db: BunSQLiteDatabase,
  cleanerId: number,
  from: string,
  to: string,
): SelectVisit[] =>
  db
    .select()
    .from(visits)
    .where(and(eq(visits.cleanerId, cleanerId), between(visits.date, from, to)))
    .orderBy(asc(visits.date), asc(visits.startTime))
    .all();

export const listUnassignedVisits = (db: BunSQLiteDatabase): SelectVisit[] =>
  db
    .select()
    .from(visits)
    .where(eq(visits.status, "UNASSIGNED"))
    .orderBy(asc(visits.date), asc(visits.startTime))
    .all();

export const insertVisits = (
  db: BunSQLiteDatabase,
  newVisits: InsertVisit[],
): SelectVisit[] => db.insert(visits).values(newVisits).returning().all();
