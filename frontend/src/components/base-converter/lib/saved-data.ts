import { MAX_INPUT_LENGTH, isBase } from "./bases"
import { isEncoding, type EncodingT } from "./encodings"

export const PRECISIONS = [8, 16, 32, 64] as const
export type PrecisionT = (typeof PRECISIONS)[number]
/** At most this many bases are shown at once. */
export const MAX_SHOWN_BASES = 12
/** Bases offered as quick buttons. */
export const COMMON_BASES = [2, 3, 4, 6, 8, 10, 12, 16, 20, 32, 36]

export type BaseConverterStorageT = {
    /** The number as the visitor typed it, and the base it was typed in. */
    value: string
    base: number
    /** The bases shown, in their order. */
    bases: number[]
    /** Digits after the point when a fraction does not end. */
    precision: PrecisionT
    lowercase: boolean
    /** Digits shown in groups ("1001 1100"). */
    group: boolean
    /** The base the steps convert to. */
    stepsTo: number
    encoding: EncodingT
}

/** The first visit: 156 in decimal, shown in bases 2, 8, 10 and 16. */
export const BASE_CONVERTER_DEFAULTS: BaseConverterStorageT = {
    value: "156", base: 10, bases: [2, 8, 10, 16], precision: 16, lowercase: false, group: true, stepsTo: 2, encoding: "base64",
}

/** Anything read from the storage -> valid saved data. */
export function repairBaseConverterData(saved: unknown): BaseConverterStorageT {
    const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof BaseConverterStorageT, unknown>>
    const D = BASE_CONVERTER_DEFAULTS
    const bases = Array.isArray(s.bases) ? [...new Set(s.bases.filter(isBase))].slice(0, MAX_SHOWN_BASES) : []
    const shown = bases.length >= 1 ? bases : D.bases
    // the number is only kept with the base it was typed in
    const kept = isBase(s.base) && shown.includes(s.base) && typeof s.value === "string" && s.value.length <= MAX_INPUT_LENGTH
    const base = kept ? (s.base as number) : shown.includes(D.base) ? D.base : shown[0]
    return {
        value: kept ? (s.value as string) : base === D.base ? D.value : "1",
        base,
        bases: shown,
        precision: PRECISIONS.includes(s.precision as PrecisionT) ? (s.precision as PrecisionT) : D.precision,
        lowercase: typeof s.lowercase === "boolean" ? s.lowercase : D.lowercase,
        group: typeof s.group === "boolean" ? s.group : D.group,
        stepsTo: isBase(s.stepsTo) ? s.stepsTo : D.stepsTo,
        encoding: isEncoding(s.encoding) ? s.encoding : D.encoding,
    }
}
