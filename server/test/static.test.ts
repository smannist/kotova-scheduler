import { afterAll, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db } from "./setup";
import { createApp } from "../src/app";

// A tiny stand-in for client/dist
const distDir = mkdtempSync(join(tmpdir(), "client-dist-"));
mkdirSync(join(distDir, "assets"));
writeFileSync(join(distDir, "index.html"), "<!doctype html><title>App</title>");
writeFileSync(join(distDir, "assets", "app.js"), "console.log('app');");

afterAll(() => rmSync(distDir, { recursive: true, force: true }));

const get = (path: string) =>
  createApp(db, { clientDist: distDir }).request(path);

describe("serving the built client", () => {
  it("serves index.html at the root", async () => {
    const response = await get("/");

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("<title>App</title>");
  });

  it("serves files from the build", async () => {
    const response = await get("/assets/app.js");

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("console.log('app');");
  });

  it("answers a page path with index.html, so a reload works", async () => {
    const response = await get("/asiakkaat/12");

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("<title>App</title>");
  });

  it("still serves the API", async () => {
    const response = await get("/api/health");

    expect(response.status).toBe(200);
  });

  it("answers an unknown API path with a JSON 404, not index.html", async () => {
    const response = await get("/api/unknown");

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      error: { code: "NOT_FOUND" },
    });
  });
});

describe("without a built client (development and tests)", () => {
  it("answers page paths with a JSON 404", async () => {
    const response = await createApp(db).request("/");

    expect(response.status).toBe(404);
  });
});
