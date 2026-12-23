// Types used only by the currency converter mini-app.

/** Rates of one base currency: 1 `base` = `rates[code]` of `code`. */
export type CurrencyRatesT = {
    base: string;
    rates: Record<string, number>;
    /** Date the rates were published (ISO, as the source gives it), when known. */
    updated: string | null;
    /** Which free API answered. */
    source: string;
}

export type CurrencyStatusT = "loading" | "ready" | "error" | "unavailable"

export type CurrencyDecimalsT = "auto" | "0" | "2" | "4" | "6"

/** What the user chose; saved on this device. */
export type CurrencyConverterSettingsT = {
    amount: string;
    from: string;
    to: string;
    decimals: CurrencyDecimalsT;
}

/** One saved conversion ("recent action"). */
export type CurrencyHistoryItemT = {
    id: string;
    amount: number;
    from: string;
    to: string;
    /** 1 `from` = `rate` `to` at the time of the conversion. */
    rate: number;
    result: number;
    /** ISO date of the conversion. */
    created: string;
}

/** What is saved on this device (under `wot:currency-converter`). */
export type CurrencyConverterStorageT = CurrencyConverterSettingsT & {
    history: CurrencyHistoryItemT[];
}
