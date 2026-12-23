import type { ProfilePublicTypes } from "@/shared/types"

/** A message of the new API (backend/chat). */
export type ChatMessageT = {
    id: number
    conversation_id: number
    sender_id: number
    body: string
    created_at: string
    edited_at: string | null
    /** When the other user read it (null: not yet). */
    read_at: string | null
}

/** A conversation with one other user, as the logged in user sees it. */
export type ConversationT = {
    id: number
    /** The other user, in the shape of a public profile (see shared/api/backend.ts). */
    other_user: ProfilePublicTypes
    last_message: ChatMessageT | null
    /** Messages of the other user not read yet. */
    unread: number
    updated_at: string
    /** False: one of the two blocked the other (or the account is closed). The history can still be read. */
    can_write: boolean
}

/** The chat being written before it exists on the server (the first message creates it). */
export type DraftConversationT = { id: null; other_user: ProfilePublicTypes }

/** What the websocket pushes: `{ event, payload }` (see backend/chat/views.py and backend/core/consumers.py). */
export type ChatSocketEventT =
    | { event: "message.created" | "message.updated"; payload: ChatMessageT }
    | {
          event: "message.deleted"
          /** `last_message`: the newest message I still see in the conversation. */
          payload: { conversation_id: number; message_id: number; for_everyone: boolean; last_message: ChatMessageT | null }
      }
    | { event: "conversation.read"; payload: { conversation_id: number; reader_id: number; read_at?: string } }
    | { event: "conversation.cleared"; payload: { conversation_id: number } }
    | { event: "conversation.typing"; payload: { conversation_id: number; user_id: number } }
    | { event: "socket.reconnected" | "pong"; payload: Record<string, unknown> }
