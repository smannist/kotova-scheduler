import { parseResponse } from "hono/client";
import { api } from "./client";

export const fetchUnassignedVisits = () =>
  parseResponse(api.visits.unassigned.$get());
