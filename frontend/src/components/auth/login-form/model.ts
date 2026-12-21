import { z } from "zod";

/**
 * Every message below is a translation key of the "auth" namespace
 * (lowercase, words joined with "_"). The form translates it when it renders the error.
 */
export const LoginUserSchema = z.object({
    email: z
        .string({ required_error: "email_required", invalid_type_error: "email_required" })
        .trim()
        .min(1, "email_required")
        .email("email_invalid"),
    password: z
        .string({ required_error: "password_required", invalid_type_error: "password_required" })
        .min(1, "password_required")
        .min(8, "password_min_8_characters"),
});

export type LoginUserT = z.infer<typeof LoginUserSchema>;
