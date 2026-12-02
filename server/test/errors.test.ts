import { describe, expect, it, spyOn } from "bun:test";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { handleError } from "../src/errors";

const responseFor = (error: Error) =>
  new Hono()
    .get("/", () => {
      throw error;
    })
    .onError(handleError)
    .request("/");

describe("handleError", () => {
  it("keeps the status of an HTTPException and gives it a generic code", async () => {
    const response = await responseFor(
      new HTTPException(401, { message: "Unauthorized" }),
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: { code: "HTTP_ERROR", message: "Unauthorized" },
    });
  });

  it("answers 500 without leaking the message of an unexpected error", async () => {
    const consoleError = spyOn(console, "error").mockImplementation(() => {});
    const response = await responseFor(new Error("database is locked"));

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: { code: "INTERNAL_ERROR", message: "Something went wrong" },
    });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
