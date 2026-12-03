import { zValidator } from "@hono/zod-validator";
import { ValidationError } from "../errors";

import type { ValidationTargets } from "hono";
import type { ZodType } from "zod";
import type { $ZodError } from "zod/v4/core";
import type { Issue } from "../errors";

const issuesOf = (zodError: $ZodError): Issue[] =>
  zodError.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

// zValidator that throws on invalid input, so handleError builds every error response
export const validate = <
  Target extends keyof ValidationTargets,
  Schema extends ZodType,
>(
  target: Target,
  schema: Schema,
) =>
  zValidator(target, schema, (result) => {
    if (!result.success) throw new ValidationError(issuesOf(result.error));
  });
