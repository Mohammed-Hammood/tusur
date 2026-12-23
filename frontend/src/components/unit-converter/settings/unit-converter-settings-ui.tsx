"use client"
import { useTranslation } from "react-i18next"
import { RiArrowUpDownLine, RiRestartLine, RiSwap2Line } from "react-icons/ri"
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
import { UNIT_CATEGORIES, UNIT_DECIMALS, UNITS_COUNT, type UnitCategoryT } from "../constants";
import type { UnitDecimalsT } from "../types";
import { CATEGORY_ICONS, categoryName, unitLabel } from "../lib";
import type { UnitConverterT } from "../hooks"

type Props = { converter: UnitConverterT }

/**
 * Side settings of the unit converter (same look and width as the currency converter's):
 * category, value, the two units with a swap button, decimals. "Convert" saves the conversion to the recent actions.
 */
export function UnitConverterSettings({ converter: c }: Props) {
    const { t } = useTranslation()
    const trigger = "w-full border border-solid border-input"
    const content = "max-h-[min(24rem,var(--radix-select-content-available-height))]"

    const unitList = (selected: string, onChange: (id: string) => void, id: string) => (
        <Select value={selected} onValueChange={onChange}>
            <SelectTrigger id={id} className={trigger}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent className={content}>
                {c.definition.units.map(unit => (
                    <SelectItem key={unit.id} value={unit.id}>{unitLabel(t, c.category, unit)}</SelectItem>
                ))}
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
                <div className="text-sm font-medium">
                    {t("units_total", { categories: UNIT_CATEGORIES.length, units: UNITS_COUNT })}
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="unit-category">{t("category_label")}</Label>
                    <Select value={c.category} onValueChange={value => c.setCategory(value as UnitCategoryT)}>
                        <SelectTrigger id="unit-category" className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className={content}>
                            {UNIT_CATEGORIES.map(category => {
                                const Icon = CATEGORY_ICONS[category]
                                return (
                                    <SelectItem key={category} value={category} textValue={categoryName(t, category)}>
                                        <span className="flex items-center gap-2">
                                            <Icon aria-hidden className="shrink-0 opacity-70" />
                                            {categoryName(t, category)}
                                        </span>
                                    </SelectItem>
                                )
                            })}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="unit-value">{t("value_label")}</Label>
                    <Input
                        id="unit-value"
                        dir="ltr"
                        inputMode="decimal"
                        value={c.valueText}
                        onChange={e => c.setValue(e.target.value)}
                        onFocus={e => e.target.select()}
                        placeholder="0"
                        className="text-start tabular-nums [direction:ltr]"
                    />
                    <p className="text-xs text-muted-foreground">{t("value_hint")}</p>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="unit-from">{t("from_label")}</Label>
                    {unitList(c.from, c.setFrom, "unit-from")}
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
                    <Label htmlFor="unit-to">{t("to_label")}</Label>
                    {unitList(c.to, c.setTo, "unit-to")}
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="unit-decimals">{t("decimals_label")}</Label>
                    <Select value={c.decimals} onValueChange={value => c.setDecimals(value as UnitDecimalsT)}>
                        <SelectTrigger id="unit-decimals" className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {UNIT_DECIMALS.map(value => (
                                <SelectItem key={value} value={value}>
                                    {value === "auto" ? t("decimals_auto") : t("decimals_fixed", { count: Number(value) })}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex gap-2">
                    <Button type="submit" className="flex-1 gap-2" disabled={c.result === null}>
                        <RiSwap2Line aria-hidden />
                        {t("convert")}
                    </Button>
                    <Button type="button" variant="secondary" className="gap-1.5" onClick={c.reset} disabled={c.isDefault}>
                        <RiRestartLine aria-hidden />
                        {t("reset")}
                    </Button>
                </div>
            </form>
        </CollapsibleSideCard>
    )
}
