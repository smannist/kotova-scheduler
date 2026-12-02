import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { createApp } from "../src/app";

describe("GET /api/health", () => {
  it("responds with status ok", async () => {
    const response = await createApp(db).request("/api/health");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });
});
