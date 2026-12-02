import type {
  absences,
  cleaners,
  customers,
  series,
  visits,
} from "../db/schema";

export type SelectCleaner = typeof cleaners.$inferSelect;
export type SelectCustomer = typeof customers.$inferSelect;
export type SelectAbsence = typeof absences.$inferSelect;
export type SelectSeries = typeof series.$inferSelect;
export type SelectVisit = typeof visits.$inferSelect;

export type InsertCleaner = typeof cleaners.$inferInsert;
export type InsertCustomer = typeof customers.$inferInsert;
export type InsertAbsence = typeof absences.$inferInsert;
export type InsertSeries = typeof series.$inferInsert;
export type InsertVisit = typeof visits.$inferInsert;
