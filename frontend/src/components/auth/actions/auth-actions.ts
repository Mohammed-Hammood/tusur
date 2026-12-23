import { Endpoints } from "@/shared/constants";
import { toProfile, type BackendAuthT } from "@/shared/api/backend";
import type { ProfileTypes } from "@/shared/types";

/** What login and register give to `useAuth().login`. */
export type AuthResultT = { token: string; profile: ProfileTypes; email_verified: boolean };

const toAuthResult = ({ token, profile }: BackendAuthT): AuthResultT => ({
    token,
    profile: toProfile(profile),
    email_verified: profile.is_email_verified,
});

const post = (url: string, data: object) =>
    fetch(url, { method: "POST", body: JSON.stringify(data), headers: { "Content-Type": "application/json" } });

/** Logs in with the new API. A wrong email / password throws `{ code: "invalid_credentials" }`. */
export const loginUser = async (data: object): Promise<AuthResultT> => {
    const res = await post(Endpoints.accountsLogin, data);
    const body = await res.json().catch(() => null);
    if (res.status === 401 || res.status === 422) {
        throw Object.assign(new Error("invalid_credentials"), { code: "invalid_credentials" });
    }
    if (!res.ok || !body?.token) {
        throw Object.assign(new Error("something_went_wrong"), { response: { data: { code: res.status === 429 ? "too_many_requests" : undefined } } });
    }
    return toAuthResult(body as BackendAuthT);
};

/**
 * Creates the account with the new API. The register form reads the errors as `{ field: ["message"] }`:
 * a 422 list of `{ loc, msg }` and a 409 ("this email is taken") are turned into that.
 */
export const registerUser = async (data: object): Promise<AuthResultT> => {
    const res = await post(Endpoints.accountsRegister, data);
    const body = await res.json().catch(() => null);
    if (res.ok && body?.token) return toAuthResult(body as BackendAuthT);

    const fieldErrors: Record<string, string[]> = {};
    if (res.status === 422 && Array.isArray(body?.detail)) {
        for (const { loc, msg } of body.detail as { loc: (string | number)[]; msg: string }[]) {
            const field = String(loc?.[0] ?? "");
            if (field) (fieldErrors[field] ??= []).push(msg);
        }
    } else if (res.status === 409 && typeof body?.detail === "string") {
        fieldErrors.email = [body.detail];
    }
    throw Object.keys(fieldErrors).length > 0 ? fieldErrors : new Error(typeof body?.detail === "string" ? body.detail : "something_went_wrong");
};

/** Ends this login on the server (the token stops working). Best effort: the visitor is logged out anyway. */
export const logoutUser = async (token: string | null): Promise<void> => {
    if (!token) return;
    try {
        await fetch(Endpoints.accountsLogout, { method: "POST", headers: { Authorization: `Token ${token}` } });
    } catch {
        // offline: the token expires by itself
    }
};

/** An error of the reset requests: `code` is a translation key, `fields` the messages of each field (if any). */
export class PasswordResetError extends Error {
    constructor(
        public code: string,
        public fields: Record<string, string> = {},
    ) {
        super(code);
    }
}

const resetError = (res: Response, body: { detail?: unknown } | null): PasswordResetError => {
    if (res.status === 429) return new PasswordResetError("too_many_requests");
    if (res.status === 400) return new PasswordResetError("code_invalid_or_expired", { code: "code_invalid_or_expired" });
    if (res.status === 422 && Array.isArray(body?.detail)) {
        // Password validation errors come without a field (`loc: []`): they belong to the new password.
        const fields: Record<string, string> = {};
        for (const { loc, msg } of body.detail as { loc: (string | number)[]; msg: string }[]) {
            fields[String(loc?.[0] ?? "") || "new_password"] ??= msg;
        }
        return new PasswordResetError("something_went_wrong", fields);
    }
    return new PasswordResetError("something_went_wrong");
};

/** Asks for a reset code by email. Succeeds whether or not the account exists (the API never tells). */
export const requestPasswordReset = async (email: string): Promise<void> => {
    const res = await post(Endpoints.accountsPasswordResetRequest, { email });
    if (!res.ok) throw resetError(res, await res.json().catch(() => null));
};

/** Sets the new password with the emailed code. Every login of the account ends (this visitor logs in again). */
export const confirmPasswordReset = async (data: { email: string; code: string; new_password: string }): Promise<void> => {
    const res = await post(Endpoints.accountsPasswordResetConfirm, data);
    if (!res.ok) throw resetError(res, await res.json().catch(() => null));
};
