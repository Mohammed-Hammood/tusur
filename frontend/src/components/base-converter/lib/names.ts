import type { TFunction } from "i18next"

/** Bases that have a name and their own explanation (`base_name_<n>` and `base_about_<n>` in base-converter.json). */
export const NAMED_BASES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 20, 32, 36]
export const isNamedBase = (base: number) => NAMED_BASES.includes(base)

/** "Hexadecimal" for 16, "Base 13" for a base without a name. */
export const baseName = (t: TFunction, base: number): string =>
    isNamedBase(base) ? t(`base_name_${base}`) : t("base_n", { n: base })
