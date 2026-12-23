"use client"
import { useTranslation } from "react-i18next"
import { RiRestartLine } from "react-icons/ri"
import {
    Button,
    Card,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { countriesList, PRAYER_METHODS } from "../constants"
import type { PrayerTimesT } from "../queries/prayer-times-query"
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = { prayer: PrayerTimesT }

/** Free text (a city, a method) must not be read as an i18n key with separators. */
const FREE_TEXT = { nsSeparator: false, keySeparator: false } as const

export const countryName = (shortName: string | null, language: string): string => {
    const country = countriesList.find(item => item.short_name === shortName)
    if (!country) return shortName ?? ""
    return (country.name as Record<string, string>)[language] ?? country.name.en
}

/** Left column: school (calculation method), country and city. */
export function PrayerTimesFilters({ prayer }: Props) {
    const { t, i18n } = useTranslation()
    const { country, city, method, cities, isLoading, ready } = prayer
    const dir = i18n.dir(i18n.language)
    const disabled = !ready || isLoading
    const hasSelection = !!country || !!city

    return (
        <CollapsibleSideCard title={t("filters_title")} label={t("filters_title")}>
            <div className="flex items-center justify-end gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 gap-1.5 px-2"
                    disabled={disabled || !hasSelection}
                    onClick={prayer.resetFilters}
                >
                    <RiRestartLine aria-hidden /> {t("filters_reset")}
                </Button>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="prayer-method">{t("filter_school")}</Label>
                <Select dir={dir} value={String(method)} onValueChange={value => prayer.setMethod(Number(value))} disabled={disabled}>
                    <SelectTrigger id="prayer-method">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {PRAYER_METHODS.map((item, index) => (
                            <SelectItem key={item.id} value={String(index)}>
                                {t(`method_${index}`, { defaultValue: item.name, ...FREE_TEXT })}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="prayer-country">{t("filter_country")}</Label>
                <Select dir={dir} value={country ?? ""} onValueChange={value => prayer.setCountry(value)} disabled={disabled}>
                    <SelectTrigger id="prayer-country">
                        <SelectValue placeholder={t("select_placeholder")} />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                        {countriesList.map(item => (
                            <SelectItem key={item.name.en} value={item.short_name}>
                                {countryName(item.short_name, i18n.language)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="prayer-city">{t("filter_city")}</Label>
                <Select dir={dir} value={city ?? ""} onValueChange={value => prayer.setCity(value)} disabled={disabled || !country}>
                    <SelectTrigger id="prayer-city">
                        <SelectValue placeholder={t(country ? "select_placeholder" : "select_country_first")} />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                        {cities.map(item => (
                            <SelectItem key={item} value={item}>
                                {t(item, { defaultValue: item, ...FREE_TEXT })}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </CollapsibleSideCard>
    )
}
