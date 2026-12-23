import { createPersistedStore, loadSavedData } from "@/shared/lib/persisted-store"
import { TRACKERS_HISTORY_LIMIT } from "../constants/history"
import type { TrackerHistoryItemT } from "../types"

/** What is saved on this device (under `wot:trackers-history`): the lists of every account, each newest first. */
type TrackersHistoryStorageT = { all: TrackerHistoryItemT[] }

type TrackersHistoryStore = TrackersHistoryStorageT & {
    /** The list of the account in `userId` (computed from `all`). */
    items: TrackerHistoryItemT[]
    /** The account the list belongs to (null until loaded on the client). */
    userId: number | null
    load: (userId: number) => void
    /** Puts a tracker at the top of its account's list (once), keeping TRACKERS_HISTORY_LIMIT per account. */
    add: (item: Omit<TrackerHistoryItemT, "visited">) => void
    remove: (userId: number, id: number) => void
    clear: (userId: number) => void
}

const isText = (value: unknown): value is string => typeof value === "string" && value.length > 0

function isHistoryItem(value: unknown): value is TrackerHistoryItemT {
    const item = value as Partial<TrackerHistoryItemT> | null
    return !!item && Number.isInteger(item.id) && Number.isInteger(item.user_id) && isText(item.title)
        && typeof item.status === "string" && isText(item.visited)
        && (item.image === undefined || typeof item.image === "string")
}

export function repairTrackersHistory(saved: unknown): TrackersHistoryStorageT {
    const all = (saved as Partial<Record<"all", unknown>> | null)?.all
    const items = Array.isArray(all) ? all.filter(isHistoryItem) : []
    // at most TRACKERS_HISTORY_LIMIT per account
    const counts = new Map<number, number>()
    return {
        all: items.filter(item => {
            const count = (counts.get(item.user_id) ?? 0) + 1
            counts.set(item.user_id, count)
            return count <= TRACKERS_HISTORY_LIMIT
        }),
    }
}

const listOf = (all: TrackerHistoryItemT[], userId: number | null) => all.filter(item => item.user_id === userId)

/** The trackers opened on this device by the logged in account ("Recently visited"). */
export const useTrackersHistoryStore = createPersistedStore<TrackersHistoryStore, TrackersHistoryStorageT>(
    (set, get, api) => {
        const setAll = (all: TrackerHistoryItemT[], userId = get().userId) => set({ all, userId, items: listOf(all, userId) })
        return {
            all: [],
            items: [],
            userId: null,
            load: (userId) => void loadSavedData(api).then(() => setAll(get().all, userId)),
            add: (item) => void loadSavedData(api).then(() => {
                const all = get().all
                const mine = [
                    { ...item, visited: new Date().toISOString() },
                    ...all.filter(saved => saved.user_id === item.user_id && saved.id !== item.id),
                ].slice(0, TRACKERS_HISTORY_LIMIT)
                setAll([...mine, ...all.filter(saved => saved.user_id !== item.user_id)], item.user_id)
            }),
            remove: (userId, id) => setAll(get().all.filter(item => !(item.user_id === userId && item.id === id))),
            clear: (userId) => setAll(get().all.filter(item => item.user_id !== userId)),
        }
    },
    {
        name: "trackers-history",
        version: 1,
        save: ({ all }) => ({ all }),
        repair: repairTrackersHistory,
        derive: ({ all, userId }) => ({ items: listOf(all, userId) }),
    },
)
