import { z } from "zod";
import { MAX_DURATION_MIN, MIN_DURATION_MIN } from "../domain/duration";
import { yearMonthSchema } from "./common";

export const availabilityQuerySchema = z.object({
  area: z.string().min(1),
  month: yearMonthSchema,
  durationMin: z.coerce
    .number()
    .int()
    .min(MIN_DURATION_MIN)
    .max(MAX_DURATION_MIN),
  cleanerId: z.coerce.number().int().positive().optional(),
});
