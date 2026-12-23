import { z } from "zod";

/**
 * Every message below is a translation key of the "auth" namespace
 * (lowercase, words joined with "_"). The form translates it when it renders the error.
 */
export const ResetRequestSchema = z.object({
    email: z.string().trim().min(1, "email_required").email("email_invalid"),
});

export type ResetRequestT = z.infer<typeof ResetRequestSchema>;

export const ResetConfirmSchema = z
    .object({
        code: z
            .string()
            .trim()
            .min(1, "code_required")
            .regex(/^\d{6}$/, "code_invalid_format"),
        new_password: z
            .string()
            .min(1, "password_required")
            .min(8, "password_min_8_characters")
            .max(30, "password_max_30_characters"),
        confirm_password: z.string().min(1, "confirm_password_required"),
    })
    .refine((data) => data.new_password === data.confirm_password, {
        path: ["confirm_password"],
        message: "passwords_do_not_match",
    });

export type ResetConfirmT = z.infer<typeof ResetConfirmSchema>;
