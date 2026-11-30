import { describe, expect, it } from "bun:test";
import { app } from "../src/app";

describe("GET /api/health", () => {
  it("responds with status ok", async () => {
    const res = await app.request("/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });
});
