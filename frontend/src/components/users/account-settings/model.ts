import { z } from "zod";

/**
 * Every message below is a translation key of the "users" namespace
 * (lowercase, words joined with "_"). The forms translate it when they render the error.
 */

export const GENDERS = ["not selected", "male", "female"] as const;

const nameField = z.string().trim().max(25, "name_max_25_characters");

export const ProfileGeneralSchema = z.object({
    first_name: nameField.min(1, "first_name_required"),
    patronymic: nameField,
    last_name: nameField.min(1, "last_name_required"),
    birthday: z.string(),
    description: z.string().trim().max(1000, "bio_max_1000_characters"),
    gender: z.enum(GENDERS),
    is_quote_visible: z.boolean(),
});

export const ProfileEmailSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "email_required")
        .max(250, "email_max_250_characters")
        .email("email_invalid"),
    password: z.string().min(1, "current_password_required"),
});

export const ProfileDomainSchema = z.object({
    domain: z
        .string()
        .trim()
        .min(1, "profile_url_required")
        .min(4, "profile_url_min_4_characters")
        .max(30, "profile_url_max_30_characters")
        .regex(/^[A-Za-z0-9.\-+_@]+$/, "profile_url_invalid_characters"),
});

export type ProfileGeneralT = z.infer<typeof ProfileGeneralSchema>;
export type ProfileEmailT = z.infer<typeof ProfileEmailSchema>;
export type ProfileDomainT = z.infer<typeof ProfileDomainSchema>;
