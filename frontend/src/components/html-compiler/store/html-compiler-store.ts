import { createPersistedStore } from "@/shared/lib/persisted-store"
import { HTML_COMPILER_FONT_SIZE_MAX, HTML_COMPILER_FONT_SIZE_MIN, HTML_COMPILER_SPLIT_MAX, HTML_COMPILER_SPLIT_MIN, HTML_COMPILER_STARTER_CODE } from "../constants"
import type { HtmlCompilerStorageTypes } from "../types"

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const HTML_COMPILER_DEFAULTS: HtmlCompilerStorageTypes = {
    code: HTML_COMPILER_STARTER_CODE,
    theme: "light",
    fontSize: 16,
    orientation: "desktop",
    splitRatio: 50,
    instantRun: false,
}

/** Anything read from the storage -> valid settings (an empty editor gets the starter code back). */
export function repairHtmlCompilerData(saved: unknown): HtmlCompilerStorageTypes {
    const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof HtmlCompilerStorageTypes, unknown>>
    const D = HTML_COMPILER_DEFAULTS
    const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)
    return {
        code: typeof s.code === "string" && s.code.trim().length > 0 ? s.code : D.code,
        theme: s.theme === "dark" || s.theme === "light" ? s.theme : D.theme,
        fontSize: finite(s.fontSize) ? clamp(Math.round(s.fontSize), HTML_COMPILER_FONT_SIZE_MIN, HTML_COMPILER_FONT_SIZE_MAX) : D.fontSize,
        orientation: s.orientation === "mobile" || s.orientation === "desktop" ? s.orientation : D.orientation,
        splitRatio: finite(s.splitRatio) ? clamp(s.splitRatio, HTML_COMPILER_SPLIT_MIN, HTML_COMPILER_SPLIT_MAX) : D.splitRatio,
        instantRun: typeof s.instantRun === "boolean" ? s.instantRun : D.instantRun,
    }
}

type HtmlCompilerStore = HtmlCompilerStorageTypes & {
    /** Saves the given fields (each one is checked, so a bad value cannot break the editor). */
    update: (values: Partial<HtmlCompilerStorageTypes>) => void
}

/**
 * The HTML compiler's code and settings, saved on this device under `wot:html-compiler` (see `createPersistedStore`).
 * The page's hook keeps the live values and writes here only when they are final (code after a pause, split when let go).
 */
export const useHtmlCompilerStore = createPersistedStore<HtmlCompilerStore, HtmlCompilerStorageTypes>(
    (set, get) => ({
        ...HTML_COMPILER_DEFAULTS,
        update: (values) => {
            const { code, theme, fontSize, orientation, splitRatio, instantRun } = get()
            set(repairHtmlCompilerData({ code, theme, fontSize, orientation, splitRatio, instantRun, ...values }))
        },
    }),
    {
        name: "html-compiler",
        version: 1,
        save: ({ code, theme, fontSize, orientation, splitRatio, instantRun }) => ({ code, theme, fontSize, orientation, splitRatio, instantRun }),
        repair: repairHtmlCompilerData,
    },
)
