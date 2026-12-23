"use client"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowUpDownLine, RiExchangeDollarLine, RiRestartLine } from "react-icons/ri"
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import type { CurrencyConverterT } from "../hooks"
import { currencyName } from "../lib"
import { CURRENCY_CODES, CURRENCY_DECIMALS } from "../constants"
import { CURRENCY_DEFAULTS } from "../lib/saved-data"
import type { CurrencyDecimalsT } from "../types"

type Props = { converter: CurrencyConverterT }

/**
 * Side settings of the currency converter (same look and width as the books/movies side filters):
 * amount, the two currencies with a swap button, decimals. "Convert" saves the conversion to the recent actions.
 */
export function CurrencyConverterSettings({ converter: c }: Props) {
    const { t, i18n } = useTranslation("currency-converter")

    // "USD · US Dollar": the text starts with the code, so typing a code in the open list jumps to it.
    const options = useMemo(
        () => CURRENCY_CODES.map(code => ({ code, label: `${code} · ${currencyName(code, i18n.language)}` })),
        [i18n.language],
    )

    const trigger = "w-full border border-solid border-input"
    const D = CURRENCY_DEFAULTS
    const canReset = c.amountText !== D.amount || c.from !== D.from || c.to !== D.to || c.decimals !== D.decimals
    const list = (selected: string, onChange: (code: string) => void, id: string) => (
        <Select value={selected} onValueChange={onChange}>
            <SelectTrigger id={id} className={trigger}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[min(24rem,var(--radix-select-content-available-height))]">
                {options.map(({ code, label }) => <SelectItem key={code} value={code}>{label}</SelectItem>)}
            </SelectContent>
        </Select>
    )

    return (
        <CollapsibleSideCard title={t("settings_label")} label={t("settings_label")}>
            <form
                onSubmit={e => { e.preventDefault(); c.convert() }}
                className="flex flex-col gap-4"
                aria-label={t("settings_label")}
            >
                <div className="text-sm font-medium">{t("currencies_total", { count: CURRENCY_CODES.length })}</div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="currency-amount">{t("amount_label")}</Label>
                    <Input
                        id="currency-amount"
                        dir="ltr"
                        inputMode="decimal"
                        value={c.amountText}
                        onChange={e => c.setAmount(e.target.value)}
                        onFocus={e => e.target.select()}
                        placeholder="0"
                        className="text-start tabular-nums [direction:ltr]"
                    />
                    <p className="text-xs text-muted-foreground">{t("amount_hint")}</p>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="currency-from">{t("from_label")}</Label>
                    {list(c.from, c.setFrom, "currency-from")}
                </div>

                <div className="relative flex justify-center">
                    <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" aria-hidden />
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="relative size-9 rounded-full"
                        onClick={c.swap}
                        title={t("swap")}
                        aria-label={t("swap")}
                    >
                        <RiArrowUpDownLine aria-hidden />
                    </Button>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="currency-to">{t("to_label")}</Label>
                    {list(c.to, c.setTo, "currency-to")}
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="currency-decimals">{t("decimals_label")}</Label>
                    <Select value={c.decimals} onValueChange={value => c.setDecimals(value as CurrencyDecimalsT)}>
                        <SelectTrigger id="currency-decimals" className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {CURRENCY_DECIMALS.map(value => (
                                <SelectItem key={value} value={value}>
                                    {value === "auto" ? t("decimals_auto") : t("decimals_fixed", { count: Number(value) })}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button type="submit" className="flex-1 gap-2" disabled={c.status !== "ready" || c.amount <= 0}>
                        <RiExchangeDollarLine aria-hidden />
                        {t("convert")}
                    </Button>
                    <Button type="button" variant="outline" className="gap-1.5" onClick={c.reset} disabled={!canReset}>
                        <RiRestartLine aria-hidden />
                        {t("reset")}
                    </Button>
                </div>
            </form>
        </CollapsibleSideCard>
    )
}
