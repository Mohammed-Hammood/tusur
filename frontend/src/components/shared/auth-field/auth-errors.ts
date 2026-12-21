/**
 * Helpers that turn whatever the login/register requests throw into translation keys
 * of the "auth" namespace. Keys are lowercase and use "_" instead of spaces.
 */

import { ApiError } from "@/shared/api/request";

export const AUTH_NAMESPACE = "auth";

/** "User with this email address already exists." -> "user_with_this_email_address_already_exists" */
export const toTranslationKey = (text: string): string =>
    text
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "_")
        .replace(/^_+|_+$/g, "");

/** Key for a failed request of the auth / account forms (an `ApiError` of the API, or a network failure). */
export const getAuthErrorKey = (error: unknown): string => {
    if (error instanceof ApiError) {
        if (error.status === 401) return "invalid_credentials";
        if (error.status === 429) return "too_many_requests";
        return "something_went_wrong";
    }
    if (error instanceof TypeError) return "network_error"; // fetch() rejects with TypeError when offline
    if ((error as { code?: string })?.code === "invalid_credentials") return "invalid_credentials";
    return "something_went_wrong";
};

/** The message the API sent with a failed request, if any (an `ApiError`'s `detail`, or `serverMessage`). */
export const getServerMessage = (error: unknown): string | undefined => {
    const message =
        error instanceof ApiError
            ? (error.message.startsWith("Request failed") ? undefined : error.message)
            : (error as { serverMessage?: string })?.serverMessage;
    return typeof message === "string" && message.trim() ? message : undefined;
};
