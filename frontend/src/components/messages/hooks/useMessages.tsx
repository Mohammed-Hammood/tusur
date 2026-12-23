"use client"
import { useCallback, useEffect } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants"
import { useRealtimeEvent, type RealtimeEventT } from "@/shared/realtime"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useMessagesStore } from "../store"
import { fetchConversations } from "../queries/messages-api"
import type { ChatMessageT, ChatSocketEventT } from "../types"

export const CONVERSATIONS_KEY = [Endpoints.chatConversations]

/**
 * Keeps the chats of the logged in user up to date: loads the conversations, then applies what the shared
 * websocket (shared/realtime) pushes: new / edited / deleted messages, read receipts, "typing…".
 * After a reconnection the list is reloaded, to catch what was missed while the socket was closed.
 */
export function useMessages(): void {
    const { token, profile } = useAuth()
    const meId = profile?.id ?? null
    const queryClient = useQueryClient()
    // A failed load must not toast; a 401 still logs the user out.
    const handleError = useApiErrorHandler({ silent: true })

    const { data, error } = useQuery({
        queryKey: [...CONVERSATIONS_KEY, token],
        queryFn: ({ signal }) => fetchConversations({ token, signal }),
        enabled: !!token,
        retry: false,
        // live through the websocket: reloaded only after a reconnection
        staleTime: Infinity,
    })

    useEffect(() => {
        const store = useMessagesStore.getState()
        if (!token || meId === null) store.clear()
        else if (data) store.setConversations(data)
    }, [data, token, meId])

    useEffect(() => {
        if (error) handleError(error)
    }, [error, handleError])

    const onEvent = useCallback(
        (raw: RealtimeEventT) => {
            if (meId === null) return
            const store = useMessagesStore.getState()
            const reloadList = () => void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY })
            const event = raw as ChatSocketEventT
            switch (event.event) {
                case "socket.reconnected":
                    reloadList()
                    break
                case "message.created":
                case "message.updated":
                    // a message of a conversation that is not in the list yet: someone started a chat
                    if (!store.applyMessage(event.payload, meId)) reloadList()
                    break
                case "message.deleted":
                    store.removeMessage(
                        event.payload.conversation_id,
                        event.payload.message_id,
                        event.payload.last_message as ChatMessageT | null | undefined,
                    )
                    break
                case "conversation.read":
                    store.markRead(event.payload.conversation_id, event.payload.reader_id, meId, event.payload.read_at)
                    break
                case "conversation.cleared":
                    store.clearConversation(event.payload.conversation_id)
                    break
                case "conversation.typing":
                    if (event.payload.user_id !== meId) store.setTyping(event.payload.conversation_id)
                    break
            }
        },
        [meId, queryClient],
    )
    useRealtimeEvent(onEvent)
}
