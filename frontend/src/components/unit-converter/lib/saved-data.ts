import { DEFAULT_UNIT_CATEGORY, UNIT_DECIMALS, UNIT_HISTORY_LIMIT, UNIT_VALUE_MAX_LENGTH, isUnitCategory, isUnitOf } from "../constants"
import type { UnitConverterStorageT, UnitDecimalsT, UnitHistoryItemT } from "../types"

/** The first visit: 1, the default category and its default units. */
export const UNIT_CONVERTER_DEFAULTS: UnitConverterStorageT = { category: DEFAULT_UNIT_CATEGORY, value: "1", decimals: "auto", pairs: {}, history: [] }

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

const isHistoryItem = (item: unknown): item is UnitHistoryItemT => {
    if (!item || typeof item !== "object") return false
    const it = item as Partial<UnitHistoryItemT>
    return typeof it.id === "string" && typeof it.created === "string" && isUnitCategory(it.category)
        && isUnitOf(it.category, it.from) && isUnitOf(it.category, it.to) && isNumber(it.value) && isNumber(it.result)
}

/** Anything read from the storage -> valid saved data (unknown categories and units are dropped). */
export function repairUnitConverterData(saved: unknown): UnitConverterStorageT {
    const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof UnitConverterStorageT, unknown>>
    const D = UNIT_CONVERTER_DEFAULTS
    const pairs: UnitConverterStorageT["pairs"] = {}
    if (s.pairs && typeof s.pairs === "object") {
        for (const [category, pair] of Object.entries(s.pairs as Record<string, { from?: unknown; to?: unknown } | null>)) {
            if (isUnitCategory(category) && isUnitOf(category, pair?.from) && isUnitOf(category, pair?.to)) pairs[category] = { from: pair.from, to: pair.to }
        }
    }
    return {
        category: isUnitCategory(s.category) ? s.category : D.category,
        value: typeof s.value === "string" && s.value.length <= UNIT_VALUE_MAX_LENGTH ? s.value : D.value,
        decimals: UNIT_DECIMALS.includes(s.decimals as UnitDecimalsT) ? (s.decimals as UnitDecimalsT) : D.decimals,
        pairs,
        history: (Array.isArray(s.history) ? s.history : []).filter(isHistoryItem).slice(0, UNIT_HISTORY_LIMIT),
    }
}

/** Newest first, at most UNIT_HISTORY_LIMIT; the same conversion (value + units) is kept once, moved to the top. */
export function withUnitHistoryItem(history: UnitHistoryItemT[], item: Omit<UnitHistoryItemT, "id" | "created">, now: Date = new Date()): UnitHistoryItemT[] {
    return [
        { ...item, id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`, created: now.toISOString() },
        ...history.filter(old => !(old.category === item.category && old.value === item.value && old.from === item.from && old.to === item.to)),
    ].slice(0, UNIT_HISTORY_LIMIT)
}
