import { parseResponse } from "hono/client";
import { api } from "./client";

type AvailabilityQuery = {
  area: string;
  month: string;
  durationMin: number;
};

export const fetchAvailability = ({
  area,
  month,
  durationMin,
}: AvailabilityQuery) =>
  parseResponse(
    api.availability.$get({
      query: { area, month, durationMin: String(durationMin) },
    }),
  );
