import { createPersistedStore } from "@/shared/lib/persisted-store"
import { sanitizeAmount } from "../lib/format"
import { parseCurrencyPair } from "../lib/rates"
import { CURRENCY_DEFAULTS, repairCurrencyData, withHistoryItem } from "../lib/saved-data"
import type { CurrencyConverterSettingsT, CurrencyConverterStorageT, CurrencyDecimalsT, CurrencyHistoryItemT } from "../types"

type CurrencyConverterStore = CurrencyConverterStorageT & {
    /** False until the saved data is read on the client (the server and the first render use the defaults). */
    ready: boolean
    /** Reads the saved data; a pair in the URL (/currency-converter/USD-EUR) wins over the saved one. */
    load: (pair?: string) => void
    setAmount: (raw: string) => void
    /** Choosing the currency that is on the other side swaps them instead of showing "USD to USD". */
    setFrom: (code: string) => void
    setTo: (code: string) => void
    swap: () => void
    setDecimals: (decimals: CurrencyDecimalsT) => void
    reset: () => void
    addHistory: (item: Omit<CurrencyHistoryItemT, "id" | "created">) => void
    applyHistory: (item: CurrencyHistoryItemT) => void
    removeFromHistory: (id: string) => void
    clearHistory: () => void
}

/**
 * Settings and history of the converter, saved on this device under `wot:currency-converter`
 * (every change is saved at once; see `createPersistedStore`).
 */
export const useCurrencyConverterStore = createPersistedStore<CurrencyConverterStore, CurrencyConverterStorageT>(
    (set, get, api) => ({
        ...CURRENCY_DEFAULTS,
        history: [],
        ready: false,
        load: (pair) => {
            const applyPair = () => {
                const fromUrl = parseCurrencyPair(pair)
                set(fromUrl ? { from: fromUrl[0], to: fromUrl[1], ready: true } : { ready: true })
            }
            if (api.persist.hasHydrated()) applyPair()
            else void Promise.resolve(api.persist.rehydrate()).then(applyPair)
        },
        setAmount: (raw) => set({ amount: sanitizeAmount(raw) }),
        setFrom: (code) => {
            const { from, to } = get()
            set(code === to ? { from: code, to: from } : { from: code })
        },
        setTo: (code) => {
            const { from, to } = get()
            set(code === from ? { to: code, from: to } : { to: code })
        },
        swap: () => set(({ from, to }) => ({ from: to, to: from })),
        setDecimals: (decimals) => set({ decimals }),
        reset: () => set(CURRENCY_DEFAULTS satisfies CurrencyConverterSettingsT),
        addHistory: (item) => set(({ history }) => ({ history: withHistoryItem(history, item) })),
        applyHistory: (item) => set({ amount: String(item.amount), from: item.from, to: item.to }),
        removeFromHistory: (id) => set(({ history }) => ({ history: history.filter(item => item.id !== id) })),
        clearHistory: () => set({ history: [] }),
    }),
    {
        name: "currency-converter",
        version: 1,
        save: ({ amount, from, to, decimals, history }) => ({ amount, from, to, decimals, history }),
        repair: repairCurrencyData,
    },
)
