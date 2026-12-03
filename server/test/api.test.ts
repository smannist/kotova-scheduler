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

// A new Kallio customer, added the way the planner adds one
const addSaarinen = async (): Promise<number> => {
  const response = await post("/api/customers", {
    firstName: "Helena",
    lastName: "Saarinen",
    streetAddress: "Kalliorinne 9 B 4",
    postalCode: "00530",
    city: "Helsinki",
    area: "Kallio",
    squareMeters: 85,
  });
  return (await readJson(response)).id;
};

// 20th, 09:00, 3 h, Dec 2026 - May 2027, Anna preferred
const saarinenSeries = (customerId: number) => ({
  customerId,
  preferredCleanerId: 1,
  dayOfMonth: 20,
  startTime: "09:00",
  durationMin: 180,
  startMonth: "2026-12",
  months: 6,
});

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

    expect(customers).toHaveLength(11);
    expect(customers).toContainEqual(
      expect.objectContaining({ lastName: "Lindholm", regularCleanerId: 1 }),
    );
  });

  it("suggests a visit length from the size of each home", async () => {
    const customers = await readJson(await get("/api/customers"));

    expect(customers).toContainEqual(
      expect.objectContaining({
        lastName: "Lindholm",
        squareMeters: 90,
        estimatedDurationMin: 180,
      }),
    );
  });
});

describe("POST /api/customers", () => {
  const newCustomer = {
    firstName: "Uusi",
    lastName: "Asiakas",
    streetAddress: "Merituulentie 5",
    postalCode: "00200",
    city: "Helsinki",
    area: "Lauttasaari",
    squareMeters: 55,
  };

  it("creates a customer without a regular cleaner and answers 201", async () => {
    const response = await post("/api/customers", newCustomer);

    expect(response.status).toBe(201);
    expect(await readJson(response)).toMatchObject({
      ...newCustomer,
      notes: "",
      regularCleanerId: null,
      estimatedDurationMin: 120,
    });
  });

  it("answers 400 for an area where no cleaner works", async () => {
    const response = await post("/api/customers", {
      ...newCustomer,
      area: "Turku",
    });
    const { error } = await readJson(response);

    expect(response.status).toBe(400);
    expect(error.issues).toEqual([
      { path: "area", message: "No cleaners work in this area" },
    ]);
  });

  it("answers 400 for a missing name, a bad postal code or an impossible size", async () => {
    const response = await post("/api/customers", {
      ...newCustomer,
      firstName: " ",
      postalCode: "200",
      squareMeters: 0,
    });
    const { error } = await readJson(response);

    expect(response.status).toBe(400);
    expect(error.issues.map(({ path }: { path: string }) => path)).toEqual([
      "firstName",
      "postalCode",
      "squareMeters",
    ]);
  });

  it.each(["Helsinki 2", "00200", "Espoo--keskus", "-"])(
    "answers 400 for the city %p",
    async (city) => {
      const response = await post("/api/customers", { ...newCustomer, city });
      const { error } = await readJson(response);

      expect(response.status).toBe(400);
      expect(error.issues.map(({ path }: { path: string }) => path)).toEqual([
        "city",
      ]);
    },
  );

  it.each(["Mänttä-Vilppula", "Pieksämäki", "Ekenäs"])(
    "accepts the city %p",
    async (city) => {
      const response = await post("/api/customers", { ...newCustomer, city });
      expect(response.status).toBe(201);
    },
  );
});

describe("GET /api/customers/:id/visits", () => {
  it("lists the customer's visits sorted by date", async () => {
    const visits = await readJson(await get("/api/customers/2/visits")); // Lindholm
    const dates = visits.map((visit: { date: string }) => visit.date);

    expect(visits.length).toBeGreaterThan(0);
    expect(
      visits.every((visit: { customerId: number }) => visit.customerId === 2),
    ).toBe(true);
    expect(dates).toEqual([...dates].sort());
  });

  it("answers 404 for an unknown customer", async () => {
    expect((await get("/api/customers/999/visits")).status).toBe(404);
  });
});

describe("POST /api/series/preview", () => {
  it("plans 12 months ahead for a series until further notice", async () => {
    const response = await post("/api/series/preview", {
      ...saarinenSeries(await addSaarinen()),
      months: null,
    });
    const rows = await readJson(response);

    expect(response.status).toBe(200);
    expect(rows).toHaveLength(12);
    expect(rows[0].date.startsWith("2026-12")).toBe(true);
    expect(rows[11].date.startsWith("2027-11")).toBe(true);
  });

  it("returns one proposed visit per month without saving anything", async () => {
    const response = await post(
      "/api/series/preview",
      saarinenSeries(await addSaarinen()),
    );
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
    expect(countRowsPerTable(db)).toMatchObject({ series: 0, visits: 73 });
  });

  it("rejects invalid fields with 400 and lists each problem", async () => {
    const response = await post("/api/series/preview", {
      ...saarinenSeries(await addSaarinen()),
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
      ...saarinenSeries(await addSaarinen()),
      startTime: "16:00",
    });
    const body = await readJson(response);

    expect(response.status).toBe(400);
    expect(body.error.issues).toEqual([
      { path: "startTime", message: "The visit must be within 08:00-18:00" },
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
      ...saarinenSeries(999),
    });

    expect(response.status).toBe(404);
    expect(await readJson(response)).toEqual({
      error: { code: "NOT_FOUND", message: "Customer 999 not found" },
    });
  });
});

describe("POST /api/series", () => {
  it("saves the series with all its visits and answers 201", async () => {
    const customerId = await addSaarinen();
    const response = await post("/api/series", saarinenSeries(customerId));
    const { series, visits } = await readJson(response);

    expect(response.status).toBe(201);
    expect(series).toMatchObject({ customerId, preferredCleanerId: 1 });
    expect(visits).toHaveLength(6);
    expect(
      visits.every(
        (visit: { seriesId: number }) => visit.seriesId === series.id,
      ),
    ).toBe(true);
    expect(countRowsPerTable(db)).toMatchObject({ series: 1, visits: 79 });
  });

  it("saves a series until further notice without an end", async () => {
    const response = await post("/api/series", {
      ...saarinenSeries(await addSaarinen()),
      months: null,
    });
    const { series, visits } = await readJson(response);

    expect(response.status).toBe(201);
    expect(series.months).toBeNull();
    expect(visits).toHaveLength(12);
  });

  it("makes the preferred cleaner the new customer's regular cleaner", async () => {
    await post("/api/series", saarinenSeries(await addSaarinen()));
    const customers = await readJson(await get("/api/customers"));

    expect(customers).toContainEqual(
      expect.objectContaining({
        firstName: "Helena",
        lastName: "Saarinen",
        regularCleanerId: 1,
      }),
    );
  });

  it("does not double-book: the same series again gets other cleaners", async () => {
    const series = saarinenSeries(await addSaarinen());
    const first = (await readJson(await post("/api/series", series))).visits;
    const second = (await readJson(await post("/api/series", series))).visits;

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
    // Anna's Tuesdays in January 2027, minus her vacation 11.-22.1.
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

  it("offers Anna first in Kallio, since her weekly hours tie with Mikko's", async () => {
    const days = await availability(
      "area=Kallio&month=2026-12&durationMin=180",
    );
    const thursday = days.find(
      (entry: { date: string }) => entry.date === "2026-12-17",
    );

    expect(thursday.slots[0]).toEqual({ startTime: "08:00", cleanerId: 1 });
  });

  it("answers 400 without the required query parameters", async () => {
    expect((await get("/api/availability?month=2027-01")).status).toBe(400);
  });
});

describe("POST /api/demo/reset", () => {
  it("restores the original demo data and answers 204", async () => {
    await post("/api/series", saarinenSeries(await addSaarinen()));
    const response = await post("/api/demo/reset");

    expect(response.status).toBe(204);
    expect(countRowsPerTable(db)).toMatchObject({ series: 0, visits: 73 });
  });
});

describe("unknown routes", () => {
  it("answer 404 with the standard error shape", async () => {
    const response = await get("/api/nope");

    expect(response.status).toBe(404);
    expect((await readJson(response)).error.code).toBe("NOT_FOUND");
  });
});
