import type { InferRequestType, InferResponseType } from "hono/client";
import type { api } from "../api/client";

// Data shapes as the server sends them, inferred from its routes, so they
// always match the server's types

type CleanersRoute = typeof api.cleaners;
type CustomersRoute = typeof api.customers;
type SeriesRoute = typeof api.series;

export type Cleaner = InferResponseType<CleanersRoute["$get"]>[number];
export type CleanerSchedule = InferResponseType<
  CleanersRoute[":id"]["schedule"]["$get"]
>;

export type Customer = InferResponseType<CustomersRoute["$get"]>[number];
export type CustomerVisit = InferResponseType<
  CustomersRoute[":id"]["visits"]["$get"]
>[number];

export type Visit = InferResponseType<
  typeof api.visits.unassigned.$get
>[number];
// Who cleans: the regular cleaner, a substitute or nobody yet
export type VisitStatus = Visit["status"];

export type SeriesRequest = InferRequestType<
  SeriesRoute["preview"]["$post"]
>["json"];
export type PreviewRow = InferResponseType<
  SeriesRoute["preview"]["$post"]
>[number];

export type AvailabilityDay = InferResponseType<
  typeof api.availability.$get
>[number];
export type DayStatus = AvailabilityDay["status"];
