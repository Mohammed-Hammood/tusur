import type { TranslatorT } from "@/shared/types/languages-reader"

/** Settings of the quotes page (saved on this device, under `wot:quotes`). */
export interface QuotesSettingsT {
    /** The provider that translates a quote when the visitor picks a language on its card. */
    translator: TranslatorT
}
