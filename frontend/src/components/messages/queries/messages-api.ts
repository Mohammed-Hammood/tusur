import { request, type AuthQueryCtx } from "@/shared/api/request"
import { toPublicProfile, type BackendAuthorT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { ChatMessageT, ConversationT } from "../types"

type BackendConversationT = Omit<ConversationT, "other_user"> & { other_user: BackendAuthorT }
type Page<T> = { items: T[]; count: number }

export const toConversation = (c: BackendConversationT): ConversationT => ({ ...c, other_user: toPublicProfile(c.other_user) })

/** The conversations of the logged in user, the most recent first. */
export const fetchConversations = async ({ token, signal }: Omit<AuthQueryCtx, "queryKey">): Promise<ConversationT[]> => {
    const page = await request<Page<BackendConversationT>>(`${Endpoints.chatConversations}?limit=100`, { token, signal })
    return page.items.map(toConversation)
}

/** A page of messages, oldest first (the API answers newest first), and whether there are older ones. */
export type MessagesPageT = { items: ChatMessageT[]; hasOlder: boolean }

/** The newest messages of a conversation, or (with `before`, a message id) the ones older than it. */
export const fetchMessages = async (
    conversationId: number,
    token: string | null,
    { before, signal }: { before?: number; signal?: AbortSignal } = {},
): Promise<MessagesPageT> => {
    const page = await request<Page<ChatMessageT>>(Endpoints.chatMessages(conversationId, before), { token, signal })
    return { items: [...page.items].reverse(), hasOlder: page.items.length < page.count }
}

/** The conversation with this user (created on the server when it doesn't exist yet). */
export const openConversation = async (userId: number, token: string | null): Promise<ConversationT> =>
    toConversation(await request<BackendConversationT>(Endpoints.chatConversations, { method: "POST", body: { user_id: userId }, token }))

/** The user of the new API with this handle (null when there is none). */
export const findPersonByHandle = async (handle: string, token: string | null) => {
    try {
        const p = await request<BackendAuthorT>(Endpoints.profileByHandle(handle), { token })
        return toPublicProfile(p)
    } catch {
        return null
    }
}
