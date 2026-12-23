import { createPersistedStore } from "@/shared/lib/persisted-store"
import { BASE_CONVERTER_DEFAULTS, repairBaseConverterData, type BaseConverterStorageT } from "../lib/saved-data"

type BaseConverterStore = BaseConverterStorageT & {
    set: (changes: Partial<BaseConverterStorageT>) => void
    reset: () => void
}

/** The base converter's number, bases and settings, saved on this device under `wot:base-converter`. The text tab is not saved. */
export const useBaseConverterStore = createPersistedStore<BaseConverterStore, BaseConverterStorageT>(
    (set) => ({
        ...BASE_CONVERTER_DEFAULTS,
        set: (changes) => set(changes),
        reset: () => set(BASE_CONVERTER_DEFAULTS),
    }),
    {
        name: "base-converter",
        version: 1,
        save: ({ value, base, bases, precision, lowercase, group, stepsTo, encoding }) => ({ value, base, bases, precision, lowercase, group, stepsTo, encoding }),
        repair: repairBaseConverterData,
        // the number is saved while it is typed
        saveDelay: 400,
    },
)
