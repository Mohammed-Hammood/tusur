import { create, type StateCreator } from "zustand"
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware"

/** Every mini-app saves under its own key with this prefix ("wot:currency-converter"), so all of them can be found (e.g. to reset everything). */
export const PERSISTED_KEY_PREFIX = "wot:"

export type PersistedStoreOptions<S, P> = {
    /** Name of the mini-app: the data is saved under `wot:<name>`. */
    name: string
    /** Bump it when the saved shape changes, and handle the old shape in `migrate`. */
    version: number
    /** The part of the state that is saved (the rest, e.g. `ready`, lives only in memory). */
    save: (state: S) => P
    /**
     * Turns anything read from the storage (nothing, an older version, a hand-edited value...) into valid data.
     * It always runs before the data reaches the store, so the store can trust it.
     */
    repair: (saved: unknown) => P
    /** Upgrades data saved by an older `version` (its result still goes through `repair`). */
    migrate?: (saved: unknown, fromVersion: number) => unknown
    /** Fields kept only in memory that are computed from the saved data, after every load (e.g. the text of the active document). */
    derive?: (state: S) => Partial<S>
    /**
     * Wait this long (ms) after the last change before writing, for data that changes on every key or mouse move.
     * A waiting write is done at once when the tab is hidden or closed. Default: write at once.
     */
    saveDelay?: number
}

const isBrowser = () => typeof window !== "undefined"

/** True when both saved parts have the same fields with the same values (compared by reference). */
const unchanged = <P,>(before: P | null, after: P): boolean => {
    if (before === null || typeof before !== "object" || typeof after !== "object" || after === null) return false
    const a = before as Record<string, unknown>, b = after as Record<string, unknown>
    const keys = Object.keys(b)
    return keys.length === Object.keys(a).length && keys.every(key => Object.is(a[key], b[key]))
}

const writeNow = (key: string, value: unknown) => {
    try {
        localStorage.setItem(key, JSON.stringify(value))
    } catch {
        // full or blocked: the state still works for this visit
    }
}

/**
 * localStorage under one key. Nothing is written before the saved data was read (a change made before
 * loading cannot wipe it). With `saveDelay`, only the last value of a burst of changes is written.
 */
function createStorage<P>(saveDelay = 0): PersistStorage<P> {
    let loaded = false
    /** The saved part last written (or read): its fields are compared by reference. */
    let lastSaved: P | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    let pending: (() => void) | null = null
    const flush = () => {
        clearTimeout(timer)
        const write = pending
        pending = null
        write?.()
    }
    if (saveDelay > 0 && isBrowser()) {
        window.addEventListener("pagehide", flush)
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") flush()
        })
    }

    return {
        getItem: (key) => {
            loaded = true
            try {
                const raw = localStorage.getItem(key)
                lastSaved = null // what is read goes through `repair`: the next write compares against the repaired state
                return raw ? (JSON.parse(raw) as StorageValue<P>) : null
            } catch {
                return null // broken JSON: `repair` gets nothing and gives the defaults
            }
        },
        setItem: (key, value) => {
            if (!loaded) return
            // every `set` (e.g. each key of a running test) reaches here: skip it when no saved field changed
            if (unchanged(lastSaved, value.state)) return
            lastSaved = value.state
            if (saveDelay <= 0) return writeNow(key, value)
            clearTimeout(timer)
            pending = () => writeNow(key, value)
            timer = setTimeout(flush, saveDelay)
        },
        removeItem: (key) => {
            pending = null
            clearTimeout(timer)
            try {
                localStorage.removeItem(key)
            } catch {
                // blocked: nothing to do
            }
        },
    }
}

/**
 * A Zustand store whose saved part lives in the browser under `wot:<name>`: one key per mini-app,
 * so mini-apps never overwrite each other and each one versions its own data.
 *
 * - The saved data is read only when the store calls `api.persist.rehydrate()` (in its `load()`, after the
 *   page has mounted): the server and the first client render use the defaults, so the markup matches.
 *   `api.persist.hasHydrated()` tells whether it has been read.
 * - Every `set` saves the `save(state)` part; `repair` checks whatever is read back.
 * - A change saved in another tab is read again here, so all open tabs show the same data.
 */
export function createPersistedStore<S extends object, P extends object>(
    initializer: StateCreator<S, [["zustand/persist", unknown]], []>,
    options: PersistedStoreOptions<S, P>,
) {
    const key = `${PERSISTED_KEY_PREFIX}${options.name}`

    const store = create<S>()(
        persist<S, [], [], P>(initializer, {
            name: key,
            version: options.version,
            storage: createStorage<P>(options.saveDelay),
            skipHydration: true,
            partialize: options.save,
            migrate: (saved, fromVersion) => (options.migrate ? options.migrate(saved, fromVersion) : saved) as P,
            merge: (saved, current) => {
                const next = { ...current, ...options.repair(saved) }
                return options.derive ? { ...next, ...options.derive(next) } : next
            },
        }),
    )

    if (isBrowser()) {
        window.addEventListener("storage", (event) => {
            if (event.key === key && store.persist.hasHydrated()) void store.persist.rehydrate()
        })
    }

    return store
}

export type PersistApi = {
    persist: {
        hasHydrated: () => boolean
        rehydrate: () => Promise<void> | void
        onFinishHydration: (listener: () => void) => () => void
    }
}

/**
 * Reads a persisted store's saved data (once: later calls only wait for it). Call it after the page has mounted,
 * e.g. in a store's `load()` or a component's effect.
 */
export function loadSavedData(store: PersistApi): Promise<void> {
    return store.persist.hasHydrated() ? Promise.resolve() : Promise.resolve(store.persist.rehydrate())
}

/** A saved `{ [key]: number }` map, keeping only finite numbers above 0 (best scores, best times...). */
export function repairPositiveNumbers(saved: unknown): Record<string, number> {
    const out: Record<string, number> = {}
    if (!saved || typeof saved !== "object") return out
    for (const [key, value] of Object.entries(saved)) {
        if (typeof value === "number" && Number.isFinite(value) && value > 0) out[key] = value
    }
    return out
}
