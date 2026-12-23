import { request } from "@/shared/api/request"
import { toProfileCard, toPublicProfile, type BackendAuthorT, type BackendProfileCardT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { ProfilePublicTypes } from "@/shared/types"

type PageT<T> = { items: T[]; count: number }

/** People of the new API whose name or handle matches `query`. */
export const searchPeople = async (query: string, token: string | null, signal?: AbortSignal): Promise<ProfilePublicTypes[]> => {
    type Card = Pick<BackendAuthorT, "id" | "handle" | "full_name" | "avatar">
    const page = await request<PageT<Card>>(Endpoints.profilesSearch(query), { token, signal })
    return page.items.map((p) => toPublicProfile({ id: p.id, handle: p.handle, full_name: p.full_name, avatar: p.avatar }))
}

/** The friends of the logged in user (the first page). */
export const fetchPeopleFriends = async (token: string | null, signal?: AbortSignal): Promise<ProfilePublicTypes[]> => {
    const page = await request<PageT<BackendProfileCardT>>(Endpoints.myFriends(), { token, signal })
    return page.items.map(toProfileCard)
}
