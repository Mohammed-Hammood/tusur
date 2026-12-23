"use client"
import { useEffect, useRef } from "react"
import { useAuth } from "@/components/shared/hooks"
import { useReaderStore } from "../store/readerStore"
import { deletionToApi, progressToApi, syncLanguages, wordToApi } from "./languages-sync-api"

/** A change is sent this long after the last one (a review session is one request, not one per card). */
const SYNC_DELAY = 3000
/** What one request carries at most (the API's limit); the rest goes in the next one. */
const MAX_ITEMS = 1000

let running = false
let again = false

/**
 * Sends the waiting changes of this device and applies the changes of the account. One sync at a time: a sync
 * asked for during another one runs right after it. A failed sync (offline...) keeps the changes waiting.
 */
async function runSync(userId: number, token: string, keepalive = false): Promise<void> {
    if (running) {
        again = true
        return
    }
    running = true
    try {
        do {
            again = false
            const store = useReaderStore.getState()
            store.startSync(userId)
            const { sync, words, progress } = useReaderStore.getState()

            const deleted = sync.deletedWords.slice(0, MAX_ITEMS)
            const changedWords = words.filter((item) => sync.pendingWords.includes(item.key)).slice(0, MAX_ITEMS - deleted.length)
            const changedProgress = progress.filter((item) => sync.pendingProgress.includes(item.key)).slice(0, MAX_ITEMS)
            // what this request carries: a word / lesson changed again meanwhile keeps waiting (see withSyncFinished)
            const sent = {
                words: new Map(changedWords.map((item) => [item.key, item.updated ?? ""])),
                progress: new Map(changedProgress.map((item) => [item.key, item.updated ?? ""])),
                deleted: new Set(deleted.map((item) => item.key)),
            }

            const answer = await syncLanguages(token, {
                since: sync.cursor,
                words: [...deleted.map(deletionToApi), ...changedWords.map(wordToApi)],
                progress: changedProgress.map(progressToApi),
            }, keepalive)
            useReaderStore.getState().finishSync(userId, answer, sent)

            // more than one request's worth was waiting
            const left = useReaderStore.getState().sync
            if (left.pendingWords.length + left.deletedWords.length + left.pendingProgress.length > 0 && sent.words.size + sent.deleted.size + sent.progress.size >= MAX_ITEMS) {
                again = true
            }
        } while (again)
    } catch {
        // offline, server down, logged out...: the changes stay on the device and go with the next sync
    } finally {
        running = false
    }
}

const hasWaitingChanges = (): boolean => {
    const { sync } = useReaderStore.getState()
    return sync.pendingWords.length + sync.pendingProgress.length + sync.deletedWords.length > 0
}

/**
 * Keeps the saved words and the lesson progress of a logged in user the same on all their devices.
 * The device keeps working on its own copy (offline, logged out); this sends its changes a moment after they are
 * made and brings the account's changes when a page of the app opens, when the tab comes back and when it is hidden.
 */
export function LanguagesSync(): null {
    const { token, profile } = useAuth()
    const userId = profile?.id
    const words = useReaderStore((state) => state.words)
    const progress = useReaderStore((state) => state.progress)
    const loaded = useReaderStore((state) => state.loaded)
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

    // the device's copy first (the pages load it too: `load` runs once)
    useEffect(() => useReaderStore.getState().load(), [])

    // a page opens / another account logs in: everything changed since the last sync, both ways
    useEffect(() => {
        if (!loaded || !token || userId === undefined) return
        void runSync(userId, token)

        const onVisibility = () => {
            if (document.visibilityState === "visible") void runSync(userId, token)
            // leaving: the waiting changes go now (keepalive: the request survives the page)
            else if (hasWaitingChanges()) void runSync(userId, token, true)
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [loaded, token, userId])

    // a word saved / reviewed / deleted, a lesson listened: sent a moment later
    useEffect(() => {
        if (!loaded || !token || userId === undefined || !hasWaitingChanges()) return
        clearTimeout(timer.current)
        timer.current = setTimeout(() => void runSync(userId, token), SYNC_DELAY)
        return () => clearTimeout(timer.current)
    }, [words, progress, loaded, token, userId])

    return null
}
