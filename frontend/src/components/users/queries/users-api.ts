import { request, type AuthQueryCtx } from "@/shared/api/request"
import {
    toProfileCard, toPublicProfileFull, toQuote,
    type BackendPageT, type BackendProfileCardT, type BackendPublicProfileT,
} from "@/shared/api/backend"
import type { ProfilePublicTypes } from "@/shared/types";

/** The list of users (the /users page), from the new API: any logged in user can list them. */
export const fetchUsers = async ({ queryKey, token, signal }: AuthQueryCtx) => {
    const page = await request<BackendPageT<BackendProfileCardT>>(queryKey[0], { token, signal })
    return { profiles: page.items.map(toProfileCard), profiles_count: page.count }
}

/** Public profile of a user and the quote shown on it (the /users/[domain] page), from the new API. */
export const fetchPublicProfile = async ({ queryKey, token, signal }: AuthQueryCtx) => {
    const p = await request<BackendPublicProfileT>(queryKey[0], { token, signal })
    const publicProfile: ProfilePublicTypes = toPublicProfileFull(p)
    return { publicProfile, quote: p.quote ? toQuote(p.quote) : null }
}


/** The friends of the logged in user (the profile/friends page). The API reports its status in the body. */
/** The friends of the logged in user (GET /profiles/me/friends, up to 100). */
export const fetchFriends = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<{ friends: ProfilePublicTypes[] }> => {
    const page = await request<BackendPageT<BackendProfileCardT>>(queryKey[0], { token, signal })
    return { friends: page.items.map(toProfileCard) }
}

/** The users the logged in user blocked (GET /profiles/me/blocked, up to 100). */
export const fetchBlockedUsers = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<ProfilePublicTypes[]> => {
    const page = await request<BackendPageT<BackendProfileCardT>>(queryKey[0], { token, signal })
    return page.items.map(toProfileCard)
}
