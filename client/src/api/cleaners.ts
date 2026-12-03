import { parseResponse } from "hono/client";
import { api } from "./client";

const scheduleRoute = api.cleaners[":id"].schedule;

export const fetchCleaners = () => parseResponse(api.cleaners.$get());

export const fetchCleanerSchedule = (cleanerId: number, month: string) =>
  parseResponse(
    scheduleRoute.$get({ param: { id: String(cleanerId) }, query: { month } }),
  );
