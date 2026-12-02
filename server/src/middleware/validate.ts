import { zValidator } from "@hono/zod-validator";
import { ValidationError } from "../errors";

import type { ValidationTargets } from "hono";
import type { ZodType } from "zod";

// zValidator that throws on invalid input, so handleError builds every error response
export const validate = <
  Target extends keyof ValidationTargets,
  Schema extends ZodType,
>(
  target: Target,
  schema: Schema,
) =>
  zValidator(target, schema, (result) => {
    if (!result.success) throw new ValidationError(result.error);
  });
