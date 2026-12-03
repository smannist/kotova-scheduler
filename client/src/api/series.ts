import { parseResponse } from "hono/client";
import { api } from "./client";

import type { SeriesRequest } from "../types";

export const previewSeries = (request: SeriesRequest) =>
  parseResponse(api.series.preview.$post({ json: request }));

export const confirmSeries = (request: SeriesRequest) =>
  parseResponse(api.series.$post({ json: request }));
