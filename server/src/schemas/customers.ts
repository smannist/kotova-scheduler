import { z } from "zod";

export const newCustomerSchema = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  streetAddress: z.string().trim().min(1).max(100),
  // Finnish postal codes are five digits
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/),
  // Letters only, with single spaces or hyphens between words ("Mänttä-Vilppula")
  city: z
    .string()
    .trim()
    .max(60)
    .regex(/^\p{L}+(?:[ -]\p{L}+)*$/u),
  area: z.string().trim().min(1),
  squareMeters: z.number().int().min(10).max(1000),
  notes: z.string().trim().max(500).default(""),
});
