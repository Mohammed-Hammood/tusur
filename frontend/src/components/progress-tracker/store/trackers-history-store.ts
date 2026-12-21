import { create } from "zustand"
import { Visitor } from "@/shared/lib/visitor"
import type { TrackerHistoryItemT } from "@/shared/types"

type TrackersHistoryStore = {
    items: TrackerHistoryItemT[]
    /** The account the list belongs to (null until loaded on the client). */
    userId: number | null
    load: (userId: number) => void
    add: (item: Omit<TrackerHistoryItemT, "visited">) => void
    remove: (userId: number, id: number) => void
    clear: (userId: number) => void
}

/** The trackers opened on this device by the logged in account ("Recently visited"), saved through `Visitor`. */
export const useTrackersHistoryStore = create<TrackersHistoryStore>((set) => ({
    items: [],
    userId: null,
    load: (userId) => set({ items: new Visitor().getTrackersHistory(userId), userId }),
    add: (item) => set({ items: new Visitor().addTrackerHistory(item), userId: item.user_id }),
    remove: (userId, id) => set({ items: new Visitor().removeTrackerHistory(userId, id) }),
    clear: (userId) => set({ items: new Visitor().clearTrackersHistory(userId) }),
}))
