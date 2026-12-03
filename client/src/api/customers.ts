import { parseResponse } from "hono/client";
import { api } from "./client";

import type { InferRequestType } from "hono/client";

const visitsRoute = api.customers[":id"].visits;

type NewCustomer = InferRequestType<typeof api.customers.$post>["json"];

export const fetchCustomers = () => parseResponse(api.customers.$get());

export const createCustomer = (customer: NewCustomer) =>
  parseResponse(api.customers.$post({ json: customer }));

export const fetchCustomerVisits = (customerId: number) =>
  parseResponse(visitsRoute.$get({ param: { id: String(customerId) } }));
