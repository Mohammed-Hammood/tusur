"use client"
import { useEffect } from "react"
import { create } from "zustand"
import { Endpoints } from "@/shared/constants"

/**
 * The one websocket of the logged in user (`/ws/?token=`, see backend/core/consumers.py), shared by every app.
 * The server pushes `{ event, payload }`; the apps listen with `useRealtimeEvent` and may send small signals
 * (`sendRealtime({ type: "chat.typing", conversation_id })`). Data is always changed with the REST API.
 *
 * After a reconnection the apps receive the local event `"socket.reconnected"`: what was pushed while the
 * socket was closed is lost, so they reload what they show.
 */
export type RealtimeEventT = { event: string; payload: Record<string, unknown> }

type Listener = (event: RealtimeEventT) => void

const listeners = new Set<Listener>()
let current: WebSocket | null = null

type RealtimeStoreT = {
    /** The socket is open and delivers events (false while it is (re)connecting or logged out). */
    live: boolean
    setLive: (live: boolean) => void
}

export const useRealtimeStore = create<RealtimeStoreT>((set) => ({
    live: false,
    setLive: (live) => set({ live }),
}))

/** Sends a signal on the socket. Returns false when it is not open (the signal is dropped, never queued). */
export function sendRealtime(data: Record<string, unknown>): boolean {
    if (current?.readyState !== WebSocket.OPEN) return false
    current.send(JSON.stringify(data))
    return true
}

const emit = (event: RealtimeEventT) => {
    for (const listener of listeners) {
        try {
            listener(event)
        } catch (error) {
            console.error("realtime listener failed", event.event, error)
        }
    }
}

/** Calls `listener` with every event of the socket. Keep it stable (useCallback) or read the latest state inside. */
export function useRealtimeEvent(listener: Listener): void {
    useEffect(() => {
        listeners.add(listener)
        return () => {
            listeners.delete(listener)
        }
    }, [listener])
}

/** Waits 1s, 2s, 4s... (at most 30s) between the attempts to reconnect. */
const backoff = (attempt: number) => Math.min(30_000, 1000 * 2 ** attempt)
const PING_EVERY_MS = 25_000
/** The server closes with this code when the token is refused or the login ended: no retry. */
const UNAUTHORIZED = 4401

/** Opens the socket while there is a token, and reconnects it by itself. Mount it once (app/[locale]/_providers/live-updates). */
export function useRealtimeConnection(token: string | null): void {
    useEffect(() => {
        const { setLive } = useRealtimeStore.getState()
        if (!token) {
            setLive(false)
            return
        }

        let socket: WebSocket | null = null
        let attempt = 0
        let stopped = false
        /** The server refused the token: it stays closed until the token changes. */
        let refused = false
        let retryTimer: ReturnType<typeof setTimeout> | undefined
        let pingTimer: ReturnType<typeof setInterval> | undefined

        const connect = () => {
            clearTimeout(retryTimer)
            socket = new WebSocket(`${Endpoints.wsURL}?token=${encodeURIComponent(token)}`)
            current = socket
            socket.onopen = () => {
                if (attempt > 0) emit({ event: "socket.reconnected", payload: {} })
                attempt = 0
                setLive(true)
                pingTimer = setInterval(() => sendRealtime({ type: "ping" }), PING_EVERY_MS)
            }
            socket.onmessage = (e) => {
                let data: unknown
                try {
                    data = JSON.parse(e.data as string)
                } catch {
                    return // not JSON: ignored
                }
                if (data && typeof data === "object" && typeof (data as RealtimeEventT).event === "string") {
                    emit(data as RealtimeEventT)
                }
            }
            socket.onclose = (e) => {
                clearInterval(pingTimer)
                if (current === socket) current = null
                setLive(false)
                refused = e.code === UNAUTHORIZED
                if (stopped || refused) return
                retryTimer = setTimeout(connect, backoff(attempt++))
            }
        }

        // Back online / back to the tab: no need to wait for the end of the backoff.
        const reconnectNow = () => {
            if (stopped || refused || document.visibilityState !== "visible") return
            if (!socket || socket.readyState === WebSocket.CLOSED) {
                attempt = Math.max(attempt, 1) // it was closed: what was missed must be reloaded
                connect()
            }
        }
        window.addEventListener("online", reconnectNow)
        document.addEventListener("visibilitychange", reconnectNow)

        connect()

        return () => {
            stopped = true
            clearTimeout(retryTimer)
            clearInterval(pingTimer)
            window.removeEventListener("online", reconnectNow)
            document.removeEventListener("visibilitychange", reconnectNow)
            socket?.close()
            if (current === socket) current = null
            setLive(false)
        }
    }, [token])
}
