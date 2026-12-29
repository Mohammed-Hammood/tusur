import { request, type AuthQueryCtx } from "@/shared/api/request"
import {
    toProfileCard, toPublicProfileFull,
    type BackendPageT, type BackendProfileCardT, type BackendPublicProfileT,
} from "@/shared/api/backend"
import type { ProfilePublicTypes } from "@/shared/types";

/** The list of users (the /users page), from the new API: any logged in user can list them. */
export const fetchUsers = async ({ queryKey, token, signal }: AuthQueryCtx) => {
    const page = await request<BackendPageT<BackendProfileCardT>>(queryKey[0], { token, signal })
    return { profiles: page.items.map(toProfileCard), profiles_count: page.count }
}

/** Public profile of a user (the /users/[domain] page), from the new API. */
export const fetchPublicProfile = async ({ queryKey, token, signal }: AuthQueryCtx) => {
    const p = await request<BackendPublicProfileT>(queryKey[0], { token, signal })
    const publicProfile: ProfilePublicTypes = toPublicProfileFull(p)
    return { publicProfile }
}
