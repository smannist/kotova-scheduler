import { describe, expect, it } from "bun:test";
import { db } from "./setup";
import { createApp } from "../src/app";
import { countRowsPerTable } from "../src/db/repositories/maintenance";

const get = (path: string) => createApp(db).request(path);

// Bodies are checked with expect(), so they are read untyped
const readJson = (response: Response): Promise<any> => response.json();

const post = (path: string, body?: unknown) =>
  createApp(db).request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

// 20th, 09:00, 3 h, Dec 2026 - May 2027
const saarinenSeries = {
  customerId: 1,
  preferredCleanerId: 1,
  dayOfMonth: 20,
  startTime: "09:00",
  durationMin: 180,
  startMonth: "2026-12",
  months: 6,
};

// 16:00 on 17.2.2027, Jari sick
const aaltonenSeries = {
  customerId: 10,
  preferredCleanerId: 7,
  dayOfMonth: 17,
  startTime: "16:00",
  durationMin: 120,
  startMonth: "2027-02",
  months: 1,
};

describe("GET /api/cleaners", () => {
  it("lists all cleaners sorted by name", async () => {
    const response = await get("/api/cleaners");
    const cleaners = await readJson(response);

    expect(response.status).toBe(200);
    expect(cleaners).toHaveLength(8);
    expect(cleaners[0].name).toBe("Anna Virtanen");
  });
});

describe("GET /api/customers", () => {
  it("lists all customers with their regular cleaner", async () => {
    const customers = await readJson(await get("/api/customers"));

    expect(customers).toHaveLength(12);
    expect(customers).toContainEqual(
      expect.objectContaining({ name: "Perhe Lindholm", regularCleanerId: 1 }),
    );
  });
});

describe("POST /api/series/preview", () => {
  it("returns one proposed visit per month without saving anything", async () => {
    const response = await post("/api/series/preview", saarinenSeries);
    const rows = await readJson(response);

    expect(response.status).toBe(200);
    expect(rows.map((row: { status: string }) => row.status)).toEqual([
      "OK",
      "SUBSTITUTE",
      "OK",
      "OK",
      "SUBSTITUTE",
      "OK",
    ]);
    expect(countRowsPerTable(db)).toMatchObject({ series: 0, visits: 42 });
  });

  it("rejects invalid fields with 400 and lists each problem", async () => {
    const response = await post("/api/series/preview", {
      ...saarinenSeries,
      dayOfMonth: 0,
      startTime: "9:00",
      months: 13,
    });
    const body = await readJson(response);

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(
      body.error.issues.map((issue: { path: string }) => issue.path),
    ).toEqual(expect.arrayContaining(["dayOfMonth", "startTime", "months"]));
  });

  it("rejects a visit that would end after company hours", async () => {
    const response = await post("/api/series/preview", {
      ...saarinenSeries,
      startTime: "16:00",
    });
    const body = await readJson(response);

    expect(response.status).toBe(400);
    expect(body.error.issues).toEqual([
      { path: "startTime", message: "The visit must be within 08:00–18:00" },
    ]);
  });

  it("rejects a body that is not JSON", async () => {
    const response = await createApp(db).request("/api/series/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not json",
    });

    expect(response.status).toBe(400);
    expect((await readJson(response)).error.code).toBe("BAD_REQUEST");
  });

  it("answers 404 for an unknown customer", async () => {
    const response = await post("/api/series/preview", {
      ...saarinenSeries,
      customerId: 999,
    });

    expect(response.status).toBe(404);
    expect(await readJson(response)).toEqual({
      error: { code: "NOT_FOUND", message: "Customer 999 not found" },
    });
  });
});

describe("POST /api/series", () => {
  it("saves the series with all its visits and answers 201", async () => {
    const response = await post("/api/series", saarinenSeries);
    const { series, visits } = await readJson(response);

    expect(response.status).toBe(201);
    expect(series).toMatchObject({ customerId: 1, preferredCleanerId: 1 });
    expect(visits).toHaveLength(6);
    expect(
      visits.every(
        (visit: { seriesId: number }) => visit.seriesId === series.id,
      ),
    ).toBe(true);
    expect(countRowsPerTable(db)).toMatchObject({ series: 1, visits: 48 });
  });

  it("makes the preferred cleaner the new customer's regular cleaner", async () => {
    await post("/api/series", saarinenSeries);
    const customers = await readJson(await get("/api/customers"));

    expect(customers).toContainEqual(
      expect.objectContaining({ name: "Helena Saarinen", regularCleanerId: 1 }),
    );
  });

  it("does not double-book: the same series again gets other cleaners", async () => {
    const first = (await readJson(await post("/api/series", saarinenSeries)))
      .visits;
    const second = (await readJson(await post("/api/series", saarinenSeries)))
      .visits;

    second.forEach(
      (visit: { cleanerId: number; status: string }, month: number) => {
        expect(visit.status).not.toBe("OK");
        expect(visit.cleanerId).not.toBe(first[month].cleanerId);
      },
    );
  });

  it("saves an unassigned visit so it shows up for manual handling", async () => {
    await post("/api/series", aaltonenSeries);
    const unassigned = await readJson(await get("/api/visits/unassigned"));

    expect(unassigned).toHaveLength(1);
    expect(unassigned[0]).toMatchObject({
      customerId: 10,
      cleanerId: null,
      date: "2027-02-17",
      status: "UNASSIGNED",
    });
    expect(unassigned[0].reasons[0].code).toBe("ABSENT");
  });
});

describe("GET /api/cleaners/:id/schedule", () => {
  it("returns the cleaner's visits and absences for the month", async () => {
    const response = await get("/api/cleaners/1/schedule?month=2027-01");
    const { visits, absences } = await readJson(response);

    expect(response.status).toBe(200);
    // Anna's Tuesdays in January 2027, minus her vacation 11.–22.1.
    expect(visits.map((visit: { date: string }) => visit.date)).toEqual([
      "2027-01-05",
      "2027-01-26",
    ]);
    expect(absences).toEqual([
      expect.objectContaining({
        startDate: "2027-01-11",
        endDate: "2027-01-22",
        type: "VACATION",
      }),
    ]);
  });

  it("answers 404 for an unknown cleaner", async () => {
    const response = await get("/api/cleaners/999/schedule?month=2027-01");
    expect(response.status).toBe(404);
  });

  it("answers 400 for an invalid id or month", async () => {
    expect((await get("/api/cleaners/abc/schedule?month=2027-01")).status).toBe(
      400,
    );
    expect((await get("/api/cleaners/1/schedule?month=2027-13")).status).toBe(
      400,
    );
    expect((await get("/api/cleaners/1/schedule")).status).toBe(400);
  });
});

describe("GET /api/availability", () => {
  const availability = async (query: string) =>
    readJson(await get(`/api/availability?${query}`));

  it("returns every day of the month with its free times", async () => {
    const days = await availability(
      "area=Kallio&month=2027-01&durationMin=180",
    );
    const day = (date: string) =>
      days.find((entry: { date: string }) => entry.date === date);

    expect(days).toHaveLength(31);
    expect(day("2027-01-06")).toEqual({
      date: "2027-01-06",
      status: "CLOSED",
      slots: [],
    }); // loppiainen
    expect(day("2027-01-20").status).toBe("FREE"); // Mikko is free
  });

  it("can show a single cleaner, e.g. nothing during Anna's vacation", async () => {
    const days = await availability(
      "area=Kallio&month=2027-01&durationMin=180&cleanerId=1",
    );
    const vacationDay = days.find(
      (entry: { date: string }) => entry.date === "2027-01-20",
    );
    expect(vacationDay).toEqual({
      date: "2027-01-20",
      status: "NONE",
      slots: [],
    });
  });

  it("answers 400 without the required query parameters", async () => {
    expect((await get("/api/availability?month=2027-01")).status).toBe(400);
  });
});

describe("POST /api/demo/reset", () => {
  it("restores the original demo data and answers 204", async () => {
    await post("/api/series", saarinenSeries);
    const response = await post("/api/demo/reset");

    expect(response.status).toBe(204);
    expect(countRowsPerTable(db)).toMatchObject({ series: 0, visits: 42 });
  });
});

describe("unknown routes", () => {
  it("answer 404 with the standard error shape", async () => {
    const response = await get("/api/nope");

    expect(response.status).toBe(404);
    expect((await readJson(response)).error.code).toBe("NOT_FOUND");
  });
});
