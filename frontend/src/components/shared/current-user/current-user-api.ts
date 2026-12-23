import { request } from "@/shared/api/request"
import { toProfile, type BackendMyProfileT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { ProfileTypes } from "@/shared/types"

export type CurrentUserT = { profile: ProfileTypes; emailVerified: boolean }

/**
 * The profile of the logged in user, from the new API (GET /profiles/me), in the frontend's shape.
 * An unknown, expired or revoked token answers 401 (an `ApiError`): the visitor must log in again.
 * Used by the server (load-session.ts, `apiURL` = its address of the API) and the browser (useSession).
 */
export async function fetchCurrentUser(
    token: string,
    { apiURL = Endpoints.apiURL, ...init }: { apiURL?: string; signal?: AbortSignal; cache?: RequestCache } = {},
): Promise<CurrentUserT> {
    const me = await request<BackendMyProfileT>(`${apiURL}/profiles/me`, { token, ...init })
    return { profile: toProfile(me), emailVerified: me.is_email_verified }
}
