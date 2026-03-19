import { z } from "zod";

export const emailSchema = z.string().trim().email().max(254);
export const nameSchema = z.string().trim().min(2).max(80);
export const passwordLoginSchema = z.string().min(1).max(200);
export const passwordSetSchema = z
  .string()
  .min(8)
  .max(200)
  .refine((v) => /[A-Z]/.test(v), "Include an uppercase letter.")
  .refine((v) => /[0-9]/.test(v), "Include a number.")
  .refine((v) => /[^A-Za-z0-9]/.test(v), "Include a special character.");
export const ageSchema = z.coerce.number().int().min(13).max(120);

export const phoneSchema = z
  .string()
  .trim()
  .min(7)
  .max(20)
  .regex(/^\+?[0-9][0-9 -]*$/, "Invalid phone number.")
  .transform((value) => value.replace(/[ -]/g, ""));
