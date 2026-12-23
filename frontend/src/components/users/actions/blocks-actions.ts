import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"

export type BlockResponse = { blocked: boolean }

/** Blocks the user `handle`: neither of the two sees the other or can write to them, and their friendship ends. */
export const blockUser = (handle: string, token: string | null) =>
    request<BlockResponse>(Endpoints.blockUser(handle), { method: "POST", token })

/** Unblocks the user (the friendship does not come back). */
export const unblockUser = (handle: string, token: string | null) =>
    request<BlockResponse>(Endpoints.blockUser(handle), { method: "DELETE", token })
