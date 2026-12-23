"use client"
import { useEffect, useMemo, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useFavoritesList } from "@/components/shared/favorite-toggler"
import { setFavorite } from "@/components/shared/favorite-toggler/favorite-toggler-api"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import { AppRoutes } from "@/shared/routes"
import type { FavoriteObjectTypes } from "@/shared/types"
import { HADITH_MAX_SAVED, HADITH_NOTE_MAX_LENGTH } from "../constants"
import { useHadithStore } from "../store"
import type { BookSummaryT, HadithT } from "../types"
import { useBooks } from "./use-books"

/** The favorites' kind of a saved hadith (backend/favorites). */
const KIND = "hadith"
const TITLE_TEXT_LENGTH = 80

/** "<bookKey>:<number>" -> its parts (the number can itself hold ":", e.g. "12:3"). */
const splitId = (id: string) => {
    const [book, ...rest] = id.split(":")
    return { book, number: rest.join(":") }
}

/** What the favorites page shows: the book, the number and, when known, the start of the text (it is also what its search reads). */
const favoriteOf = (id: string, bookTitle: string, text = "") => {
    const { book, number } = splitId(id)
    const start = text.replace(/\s+/g, " ").trim()
    const snippet = start.length > TITLE_TEXT_LENGTH ? `${start.slice(0, TITLE_TEXT_LENGTH)}…` : start
    return {
        objectId: id,
        title: [`${bookTitle} · ${number}`, snippet].filter(Boolean).join(" — "),
        slug: AppRoutes.hadith_item({ book, number }),
        image: "",
        type: "Hadith" as const,
        appName: "Hadith" as const,
    }
}

/** Every cached list of favorites reloads (the hearts and the favorites page follow). */
const isFavoritesQuery = ({ queryKey }: { queryKey: readonly unknown[] }) =>
    typeof queryKey[0] === "string" && queryKey[0].startsWith(Endpoints.favoritesBase)

/**
 * The saved hadith: the user's favorites of kind "hadith" when logged in, the list kept on this device otherwise.
 * Newest first, at most `HADITH_MAX_SAVED` are listed.
 */
export function useSavedHadith() {
    const { isAuthenticated, token } = useAuth()
    const { favorites, isLoading: isAccountLoading } = useFavoritesList()
    const deviceIds = useHadithStore((state) => state.savedIds)
    const toggleDevice = useHadithStore((state) => state.toggleSaved)
    const clearDevice = useHadithStore((state) => state.clearSaved)
    const deviceNotes = useHadithStore((state) => state.savedNotes)
    const setDeviceNote = useHadithStore((state) => state.setSavedNote)
    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler()

    const accountIds = useMemo(
        () => favorites.filter((item) => item.type === "Hadith").map((item) => String(item.objectId)),
        [favorites],
    )
    const ids = (isAuthenticated ? accountIds : deviceIds).slice(0, HADITH_MAX_SAVED)
    const accountFavorite = (id: string) => favorites.find((item) => item.type === "Hadith" && String(item.objectId) === id)
    const noteOf = (id: string): string => (isAuthenticated ? accountFavorite(id)?.note : deviceNotes[id]) ?? ""

    /** Writes the note of a saved hadith (empty removes it). Resolves to false when the API refused it. */
    const setNote = async (id: string, note: string): Promise<boolean> => {
        const text = note.trim().slice(0, HADITH_NOTE_MAX_LENGTH)
        if (!isAuthenticated) {
            setDeviceNote(id, text)
            return true
        }
        const favorite = accountFavorite(id)
        // just saved: its id is known once the list has reloaded
        if (!favorite?.id) return false
        try {
            await request(Endpoints.favorite(favorite.id), { method: "PATCH", body: { note: text }, token })
            queryClient.setQueryData<{ favoritesList: FavoriteObjectTypes[] }>([Endpoints.favorites()], (data) =>
                data && { favoritesList: data.favoritesList.map((item) => (item.id === favorite.id ? { ...item, note: text } : item)) },
            )
            await queryClient.invalidateQueries({ predicate: isFavoritesQuery })
            return true
        } catch (error) {
            handleError(error)
            return false
        }
    }

    /** The heart changes at once (in the cached list); when the API refuses, the list reloads and the error is shown. */
    const toggle = async (hadith: HadithT) => {
        if (!isAuthenticated) return toggleDevice(hadith.id)
        const add = !accountIds.includes(hadith.id)
        const favorite = favoriteOf(hadith.id, hadith.bookTitle, hadith.arabic || hadith.english)
        queryClient.setQueryData<{ favoritesList: FavoriteObjectTypes[] }>([Endpoints.favorites()], (data) => {
            if (!data) return data
            const others = data.favoritesList.filter((item) => !(item.type === "Hadith" && String(item.objectId) === hadith.id))
            const added: FavoriteObjectTypes = { id: 0, objectId: hadith.id, image: "", title: favorite.title, slug: favorite.slug, type: "Hadith", user: 0, timestamp: new Date().toISOString() }
            return { favoritesList: add ? [added, ...others] : others }
        })
        try {
            await setFavorite({ favorite, add }, token)
        } catch (error) {
            handleError(error)
        } finally {
            await queryClient.invalidateQueries({ predicate: isFavoritesQuery })
        }
    }

    const clear = async () => {
        if (!isAuthenticated) return clearDevice()
        try {
            await request<void>(Endpoints.favoritesOfKind(KIND), { method: "DELETE", token })
        } catch (error) {
            handleError(error)
        } finally {
            await queryClient.invalidateQueries({ predicate: isFavoritesQuery })
        }
    }

    return {
        ids,
        /** True until the account's list is known (false for a visitor who is not logged in). */
        isLoading: isAuthenticated && isAccountLoading,
        isSaved: (id: string) => ids.includes(id),
        toggle,
        noteOf,
        /** False while a hadith just saved to the account has no id yet (its note can be written a moment later). */
        canNote: (id: string) => !isAuthenticated || Boolean(accountFavorite(id)?.id),
        setNote,
        clear,
        /** Where they are kept: shown next to the list. */
        inAccount: isAuthenticated,
    }
}

/**
 * After logging in, the hadith saved on this device move to the account (once): they are added to the user's favorites,
 * then removed from the device. On failure they stay on the device and it is tried again on the next visit.
 */
export function useMoveDeviceSavedToAccount(): void {
    const { isAuthenticated, token } = useAuth()
    const { isLoading } = useFavoritesList()
    const { data: books } = useBooks()
    const loaded = useHadithStore((state) => state.loaded)
    const deviceIds = useHadithStore((state) => state.savedIds)
    const deviceNotes = useHadithStore((state) => state.savedNotes)
    const clearDevice = useHadithStore((state) => state.clearSaved)
    const queryClient = useQueryClient()
    const running = useRef(false)

    useEffect(() => {
        if (!isAuthenticated || !token || isLoading || !loaded || !books || deviceIds.length === 0 || running.current) return
        running.current = true
        const titleOf = (key: string) => books.find((book: BookSummaryT) => book.key === key)?.title ?? key
        const items = deviceIds.map((id) => {
            const favorite = favoriteOf(id, titleOf(splitId(id).book))
            return { kind: KIND, object_id: id, title: favorite.title, path: favorite.slug, note: deviceNotes[id] ?? "" }
        })
        request(Endpoints.favoritesBulk, { method: "POST", body: { items }, token })
            .then(() => {
                clearDevice()
                return queryClient.invalidateQueries({ predicate: isFavoritesQuery })
            })
            .catch(() => undefined)
            .finally(() => {
                running.current = false
            })
    }, [isAuthenticated, token, isLoading, loaded, books, deviceIds, deviceNotes, clearDevice, queryClient])
}
