import * as schema from "../schema";

import { count, getTableName, is, sql } from "drizzle-orm";
import { SQLiteTable } from "drizzle-orm/sqlite-core";

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

// Note: for operations that span all tables: resetting the demo and reporting its size.

const ALL_TABLES = Object.values(schema).filter((value) =>
  is(value, SQLiteTable),
);

const countRowsIn = (db: BunSQLiteDatabase, table: SQLiteTable): number =>
  db.select({ count: count() }).from(table).get()?.count ?? 0;

export const countRowsPerTable = (
  db: BunSQLiteDatabase,
): Record<string, number> =>
  Object.fromEntries(
    ALL_TABLES.map((table) => [getTableName(table), countRowsIn(db, table)]),
  );

export const isDatabaseEmpty = (db: BunSQLiteDatabase): boolean =>
  Object.values(countRowsPerTable(db)).every((rowCount) => rowCount === 0);

export const deleteAllRows = (db: BunSQLiteDatabase) => {
  db.transaction((tx) => {
    tx.run(sql`PRAGMA defer_foreign_keys = ON`);
    for (const table of ALL_TABLES) {
      tx.delete(table).run();
    }
  });
};
