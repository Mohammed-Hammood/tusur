import { z } from "zod";

/**
 * Every message below is a translation key of the "auth" namespace
 * (lowercase, words joined with "_"). The form translates it when it renders the error.
 */
export const UserRegisterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "email_required")
    .email("email_invalid"),
  first_name: z
    .string()
    .trim()
    .min(1, "first_name_required")
    .max(50, "first_name_max_50_characters"),
  last_name: z
    .string()
    .trim()
    .min(1, "last_name_required")
    .max(50, "last_name_max_50_characters"),
  password: z
    .string()
    .min(1, "password_required")
    .min(8, "password_min_8_characters")
    .max(30, "password_max_30_characters"),
});

export type UserRegisterT = z.infer<typeof UserRegisterSchema>;
