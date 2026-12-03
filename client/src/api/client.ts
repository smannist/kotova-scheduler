import { hc } from "hono/client";

import type { AppType } from "server/app";

// Typed fetch for every server route, e.g. api.cleaners.$get()
export const { api } = hc<AppType>("/");
