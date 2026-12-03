import { HTTPException } from "hono/http-exception";
import { NotFoundError } from "./services/notFound";

import type { ErrorHandler, NotFoundHandler } from "hono";

// Every error response has the same shape: { error: { code, message, issues? } }

type ErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "HTTP_ERROR"
  | "INTERNAL_ERROR";

export type Issue = { path: string; message: string };

type ErrorBody = {
  error: { code: ErrorCode; message: string; issues?: Issue[] };
};

// Invalid input: thrown by the validate middleware, or by a service for rules a schema cannot check
export class ValidationError extends Error {
  readonly issues: Issue[];

  constructor(issues: Issue[]) {
    super("Invalid request");
    this.issues = issues;
  }
}

const errorBody = (
  code: ErrorCode,
  message: string,
  issues?: Issue[],
): ErrorBody => ({
  error: { code, message, ...(issues && { issues }) },
});

// Hono throws HTTPException itself, e.g. 400 for a body that is not valid JSON
const codeForStatus = (status: number): ErrorCode =>
  status === 400 ? "BAD_REQUEST" : "HTTP_ERROR";

export const handleError: ErrorHandler = (error, c) => {
  if (error instanceof ValidationError) {
    return c.json(
      errorBody("VALIDATION_ERROR", error.message, error.issues),
      400,
    );
  }
  if (error instanceof NotFoundError) {
    return c.json(errorBody("NOT_FOUND", error.message), 404);
  }
  if (error instanceof HTTPException) {
    return c.json(
      errorBody(codeForStatus(error.status), error.message),
      error.status,
    );
  }

  console.error(error);
  return c.json(errorBody("INTERNAL_ERROR", "Something went wrong"), 500);
};

export const handleUnknownRoute: NotFoundHandler = (c) =>
  c.json(
    errorBody("NOT_FOUND", `No route for ${c.req.method} ${c.req.path}`),
    404,
  );
