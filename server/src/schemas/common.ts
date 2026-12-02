import { z } from "zod";

// Input formats shared by several request schemas

export const MIN_DURATION_MIN = 30;
export const MAX_DURATION_MIN = 480;

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const yearMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected a year and month as YYYY-MM");

export const timeSchema = z.iso.time({
  precision: -1,
  error: "Expected a time as HH:MM",
});
