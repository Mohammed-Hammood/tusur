import { z } from "zod";

/**
 * Every message below is a translation key of the "users" namespace
 * (lowercase, words joined with "_"). The form translates it when it renders the error.
 */
export const ChangePasswordSchema = z
  .object({
    old_password: z.string().min(1, "current_password_required"),
    new_password: z
      .string()
      .min(1, "new_password_required")
      .min(8, "password_min_8_characters")
      .max(128, "password_max_128_characters"),
    confirm_password: z.string().min(1, "confirm_password_required"),
  })
  .superRefine((values, ctx) => {
    if (values.new_password && values.confirm_password && values.new_password !== values.confirm_password) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["confirm_password"], message: "passwords_must_match" });
    }
    if (values.new_password && values.old_password && values.new_password === values.old_password) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["new_password"], message: "new_password_must_differ" });
    }
  });

export type ChangePasswordT = z.infer<typeof ChangePasswordSchema>;
