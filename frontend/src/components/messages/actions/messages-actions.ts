import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { ChatMessageT } from "../types"

export const sendMessage = (conversationId: number, body: string, token: string | null) =>
    request<ChatMessageT>(`${Endpoints.chatConversations}/${conversationId}/messages`, { method: "POST", body: { body }, token })

export const editMessage = (messageId: number, body: string, token: string | null) =>
    request<ChatMessageT>(Endpoints.chatMessage(messageId), { method: "PATCH", body: { body }, token })

/** Deletes a message only for the visitor, or for everyone (the sender only). */
export const deleteMessage = (messageId: number, forEveryone: boolean, token: string | null) =>
    request<void>(Endpoints.chatMessage(messageId, forEveryone), { method: "DELETE", token })

/** Marks the messages of the other user as read. */
export const markConversationRead = (conversationId: number, token: string | null) =>
    request<void>(Endpoints.chatRead(conversationId), { method: "POST", token })

/** Clears the chat for the visitor only (every message is hidden for them; the other user keeps them). */
export const clearConversation = (conversationId: number, token: string | null) =>
    request<void>(Endpoints.chatConversation(conversationId), { method: "DELETE", token })
