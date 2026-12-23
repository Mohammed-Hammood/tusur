import { TRANSLATORS } from "@/shared/constants/languages-reader"
import { createPersistedStore, loadSavedData } from "@/shared/lib/persisted-store"
import { DEFAULT_QUOTES_SETTINGS } from "../constants/settings"
import type { QuotesSettingsT } from "../types"

type QuotesSettingsStorageT = { settings: QuotesSettingsT }

type QuotesSettingsStore = QuotesSettingsStorageT & {
    /** Reads the saved settings (after the page has mounted: the server render uses the defaults). */
    load: () => void
    updateSettings: (patch: Partial<QuotesSettingsT>) => void
}

/** Turns anything read from the storage into valid settings. */
export function repairQuotesSettings(saved: unknown): QuotesSettingsStorageT {
    const settings = (saved as Partial<Record<"settings", Partial<QuotesSettingsT>>> | null)?.settings
    const translator = settings?.translator
    return {
        settings: { translator: TRANSLATORS.includes(translator as never) ? translator! : DEFAULT_QUOTES_SETTINGS.translator },
    }
}

/** Settings of the quotes page (the translation provider), saved on this device. */
export const useQuotesSettingsStore = createPersistedStore<QuotesSettingsStore, QuotesSettingsStorageT>(
    (set, get, api) => ({
        settings: DEFAULT_QUOTES_SETTINGS,
        load: () => void loadSavedData(api),
        updateSettings: (patch) => set(repairQuotesSettings({ settings: { ...get().settings, ...patch } })),
    }),
    {
        name: "quotes",
        version: 1,
        save: ({ settings }) => ({ settings }),
        repair: repairQuotesSettings,
    },
)
