import { z } from "zod";
import { yearMonthSchema } from "./common";

export const scheduleQuerySchema = z.object({ month: yearMonthSchema });
