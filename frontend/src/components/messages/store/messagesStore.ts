import { create } from "zustand"
import type { ChatMessageT, ConversationT } from "../types"

/** How long "typing…" stays after the last typing signal (the sender repeats it every few seconds). */
export const TYPING_SHOWN_MS = 4000

type MessagesStore = {
    /** The conversations of the logged in user, the most recent first. */
    conversations: ConversationT[]
    /** The loaded messages of each conversation (by its id), oldest first. */
    messages: Record<number, ChatMessageT[]>
    /** The conversations where the other user is typing (by id: when the last signal came). */
    typing: Record<number, number>

    setConversations: (conversations: ConversationT[]) => void
    /** Adds the conversation (a chat just created) or replaces it. */
    upsertConversation: (conversation: ConversationT) => void
    setMessages: (conversationId: number, messages: ChatMessageT[]) => void
    /**
     * The newest messages loaded from the API. They are merged, not just set: messages that came through the
     * websocket after the request started (newer than the newest of the history) are kept.
     */
    loadHistory: (conversationId: number, history: ChatMessageT[]) => void
    /** Older messages (`?before=`), added at the start. */
    prependOlder: (conversationId: number, older: ChatMessageT[]) => void
    /** A message sent / edited (by anyone). Returns false when its conversation is unknown (a new one: reload the list). */
    applyMessage: (message: ChatMessageT, meId: number) => boolean
    /**
     * A message deleted. `lastMessage` is what the server says is now the last message I see in that
     * conversation (undefined: work it out from the loaded messages).
     */
    removeMessage: (conversationId: number, messageId: number, lastMessage?: ChatMessageT | null) => void
    /** The chat was cleared for me: no message left, nothing unread. */
    clearConversation: (conversationId: number) => void
    /** `readerId` read the messages of the other user of the conversation (at `readAt`, the server's time). */
    markRead: (conversationId: number, readerId: number, meId: number, readAt?: string) => void
    /** The other user of the conversation is typing. */
    setTyping: (conversationId: number) => void
    clear: () => void
}

const byNewest = (a: ConversationT, b: ConversationT) => b.updated_at.localeCompare(a.updated_at)

const withoutKey = <T,>(record: Record<number, T>, key: number): Record<number, T> => {
    if (!(key in record)) return record
    const { [key]: _removed, ...rest } = record
    return rest
}

export const useMessagesStore = create<MessagesStore>((set, get) => ({
    conversations: [],
    messages: {},
    typing: {},

    setConversations: (conversations) => set({ conversations: [...conversations].sort(byNewest) }),

    upsertConversation: (conversation) =>
        set(({ conversations }) => ({
            conversations: [conversation, ...conversations.filter((c) => c.id !== conversation.id)].sort(byNewest),
        })),

    setMessages: (conversationId, list) => set(({ messages }) => ({ messages: { ...messages, [conversationId]: list } })),

    loadHistory: (conversationId, history) =>
        set(({ messages }) => {
            const newest = history.reduce((max, m) => Math.max(max, m.id), 0)
            const arrivedSince = (messages[conversationId] ?? []).filter((m) => m.id > newest)
            return { messages: { ...messages, [conversationId]: [...history, ...arrivedSince] } }
        }),

    prependOlder: (conversationId, older) =>
        set(({ messages }) => {
            const loaded = messages[conversationId] ?? []
            const known = new Set(loaded.map((m) => m.id))
            return { messages: { ...messages, [conversationId]: [...older.filter((m) => !known.has(m.id)), ...loaded] } }
        }),

    applyMessage: (message, meId) => {
        const { conversations, messages, typing } = get()
        const conversation = conversations.find((c) => c.id === message.conversation_id)
        const loaded = messages[message.conversation_id]
        const isNew = !loaded?.some((m) => m.id === message.id) && conversation?.last_message?.id !== message.id

        // the sender gets its own message twice (the answer of the POST and the websocket): the id keeps one
        const nextLoaded = loaded
            ? loaded.some((m) => m.id === message.id)
                ? loaded.map((m) => (m.id === message.id ? message : m))
                : [...loaded, message]
            : undefined
        // a message from the other user ends their "typing…"
        const nextTyping = message.sender_id !== meId ? withoutKey(typing, message.conversation_id) : typing

        if (!conversation) {
            set({ typing: nextTyping, ...(nextLoaded ? { messages: { ...messages, [message.conversation_id]: nextLoaded } } : {}) })
            return false
        }

        const isLast = !conversation.last_message || conversation.last_message.id <= message.id
        const updated: ConversationT = {
            ...conversation,
            last_message: isLast ? message : conversation.last_message,
            updated_at: isNew ? message.created_at : conversation.updated_at,
            unread: conversation.unread + (isNew && message.sender_id !== meId ? 1 : 0),
        }
        set({
            conversations: conversations.map((c) => (c.id === updated.id ? updated : c)).sort(byNewest),
            messages: nextLoaded ? { ...messages, [message.conversation_id]: nextLoaded } : messages,
            typing: nextTyping,
        })
        return true
    },

    removeMessage: (conversationId, messageId, lastMessage) =>
        set(({ conversations, messages }) => {
            const loaded = (messages[conversationId] ?? []).filter((m) => m.id !== messageId)
            return {
                messages: { ...messages, [conversationId]: loaded },
                conversations: conversations.map((c) => {
                    if (c.id !== conversationId) return c
                    if (lastMessage !== undefined) return { ...c, last_message: lastMessage }
                    return c.last_message?.id === messageId ? { ...c, last_message: loaded[loaded.length - 1] ?? null } : c
                }),
            }
        }),

    clearConversation: (conversationId) =>
        set(({ conversations, messages }) => ({
            messages: { ...messages, [conversationId]: [] },
            conversations: conversations.map((c) => (c.id === conversationId ? { ...c, last_message: null, unread: 0 } : c)),
        })),

    markRead: (conversationId, readerId, meId, readAt) =>
        set(({ conversations, messages }) => {
            if (readerId === meId) {
                return { conversations: conversations.map((c) => (c.id === conversationId ? { ...c, unread: 0 } : c)) }
            }
            // the other user read my messages: they are "seen"
            const at = readAt ?? new Date().toISOString()
            const seen = (m: ChatMessageT): ChatMessageT => (m.sender_id === meId && !m.read_at ? { ...m, read_at: at } : m)
            return {
                messages: messages[conversationId] ? { ...messages, [conversationId]: messages[conversationId].map(seen) } : messages,
                conversations: conversations.map((c) =>
                    c.id === conversationId && c.last_message ? { ...c, last_message: seen(c.last_message) } : c
                ),
            }
        }),

    setTyping: (conversationId) => {
        const at = Date.now()
        set(({ typing }) => ({ typing: { ...typing, [conversationId]: at } }))
        setTimeout(() => {
            // only when no newer signal came meanwhile
            if (get().typing[conversationId] === at) set(({ typing }) => ({ typing: withoutKey(typing, conversationId) }))
        }, TYPING_SHOWN_MS)
    },

    clear: () => set({ conversations: [], messages: {}, typing: {} }),
}))

/** Messages the logged in user has not read yet, in all the conversations (the badge of the sidebar). */
export const selectUnreadTotal = (s: MessagesStore): number => s.conversations.reduce((sum, c) => sum + c.unread, 0)
