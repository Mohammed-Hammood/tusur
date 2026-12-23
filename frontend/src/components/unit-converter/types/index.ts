import type { UnitCategoryT, UNIT_DECIMALS } from "../constants/units";

export type UnitDecimalsT = (typeof UNIT_DECIMALS)[number]

/** The two units chosen in one category. */
export type UnitPairT = { from: string; to: string }

/** What the user chose; saved on this device. Every category remembers its own pair of units. */
export type UnitConverterSettingsT = {
    category: UnitCategoryT;
    value: string;
    decimals: UnitDecimalsT;
    pairs: Partial<Record<UnitCategoryT, UnitPairT>>;
}

/** One saved conversion ("recent action"). */
export type UnitHistoryItemT = {
    id: string;
    category: UnitCategoryT;
    value: number;
    from: string;
    to: string;
    result: number;
    /** ISO date of the conversion. */
    created: string;
}

/** What is saved on this device (under `wot:unit-converter`). */
export type UnitConverterStorageT = UnitConverterSettingsT & {
    history: UnitHistoryItemT[];
}
