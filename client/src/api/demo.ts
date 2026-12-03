import { parseResponse } from "hono/client";
import { api } from "./client";

export const resetDemoData = () => parseResponse(api.demo.reset.$post());
