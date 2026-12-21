import { Endpoints } from "@/shared/constants";
import { toProfile, type BackendAuthT } from "@/shared/api/backend";
import type { ProfileTypes } from "@/shared/types";

/** What login and register give to `useAuth().login`. */
export type AuthResultT = { token: string; profile: ProfileTypes };

const toAuthResult = ({ token, profile }: BackendAuthT): AuthResultT => ({
    token,
    profile: toProfile(profile),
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
