import { z } from "zod";
import { COMPANY_CLOSES, COMPANY_OPENS } from "../domain/availability";
import { toMinutes } from "../domain/time";

import {
  MAX_DURATION_MIN,
  MIN_DURATION_MIN,
  timeSchema,
  yearMonthSchema,
} from "./common";

const fitsCompanyHours = ({
  startTime,
  durationMin,
}: {
  startTime: string;
  durationMin: number;
}) =>
  toMinutes(startTime) >= toMinutes(COMPANY_OPENS) &&
  toMinutes(startTime) + durationMin <= toMinutes(COMPANY_CLOSES);

export const seriesRequestSchema = z
  .object({
    customerId: z.number().int().positive(),
    preferredCleanerId: z.number().int().positive(),
    dayOfMonth: z.number().int().min(1).max(31),
    startTime: timeSchema,
    durationMin: z.number().int().min(MIN_DURATION_MIN).max(MAX_DURATION_MIN),
    startMonth: yearMonthSchema,
    months: z.number().int().min(1).max(12),
  })
  .refine(fitsCompanyHours, {
    message: `The visit must be within ${COMPANY_OPENS}–${COMPANY_CLOSES}`,
    path: ["startTime"],
  });
