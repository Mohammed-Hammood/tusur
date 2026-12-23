"use client"
import { useTranslation } from "react-i18next"
import { RiSettings3Line } from "react-icons/ri"
import { ColorSelect } from "@/components/shared/color-select"
import { FontFamilySelect, type FontOptionT } from "@/components/shared/font-family-select"
import { Button, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Slider } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { HADITH_BUNDLED_FONTS, HADITH_FONT_SIZE, HADITH_FONTS, HADITH_PAGE_SIZES, HADITH_LINE_HEIGHT, TRANSLATION_LANGUAGES, TRANSLATION_NAME } from "../constants"
import { translationLanguage } from "../lib/translation"
import type { TranslationSettingT } from "../types"
import { hadithReadingDefaults } from "../lib/saved-data"
import { useHadithStore } from "../store"

/** A sample of the Arabic text, drawn in each font of the list. */
const FONT_SAMPLE = "إنما الأعمال بالنيات"

type SliderFieldProps = {
    id: string
    label: string
    value: number
    unit: string
    min: number
    max: number
    step: number
    onChange: (value: number) => void
}

function SliderField({ id, label, value, unit, min, max, step, onChange }: SliderFieldProps) {
    return (
        <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
                <Label htmlFor={id}>{label}</Label>
                <span dir="ltr" className="text-xs tabular-nums text-muted-foreground">{Number.isInteger(step) ? value : value.toFixed(2)}{unit}</span>
            </div>
            <Slider id={id} aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={([next]) => onChange(next)} />
        </div>
    )
}

/**
 * How the hadith are shown: the translation under the Arabic, the hadith in one page of the list, the size, line height and font of the Arabic text,
 * and the background of the cards. Every change applies at once and is saved on this device; "Reset settings"
 * returns the defaults (the translation stays as it is).
 */
export function HadithSettingsCard() {
    const { t, i18n } = useTranslation("hadith")
    const { t: tc } = useTranslation("common")
    const { translation, pageSize, fontSize, lineHeight, fontFamily, backgroundColor, setTranslation, setPageSize, setReading, resetReading } = useHadithStore()
    const autoLanguage = translationLanguage("auto", i18n.language)

    const defaults = hadithReadingDefaults()
    const isDefault = fontSize === defaults.fontSize && lineHeight === defaults.lineHeight
        && fontFamily === defaults.fontFamily && backgroundColor === defaults.backgroundColor
    const fonts: FontOptionT[] = HADITH_FONTS.map((font) => ({
        value: font,
        label: font,
        family: font,
        note: font === defaults.fontFamily ? t("font_default") : HADITH_BUNDLED_FONTS.includes(font) ? tc("font_family_bundled") : undefined,
    }))

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiSettings3Line aria-hidden /> {t("settings_title")}</span>} label={t("settings_title")}>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-translation">{t("setting_translation")}</Label>
                <Select dir={i18n.dir()} value={translation} onValueChange={(value) => setTranslation(value as TranslationSettingT)}>
                    <SelectTrigger id="hadith-translation" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="auto">{t("translation_auto", { language: autoLanguage ? TRANSLATION_NAME[autoLanguage] : "" })}</SelectItem>
                        {TRANSLATION_LANGUAGES.map((language) => <SelectItem key={language} value={language}>{TRANSLATION_NAME[language]}</SelectItem>)}
                        <SelectItem value="off">{t("translation_off")}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-page-size">{t("setting_page_size")}</Label>
                <Select dir={i18n.dir()} value={String(pageSize)} onValueChange={(value) => setPageSize(Number(value))}>
                    <SelectTrigger id="hadith-page-size" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {HADITH_PAGE_SIZES.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <SliderField id="hadith-font-size" label={t("setting_font_size")} value={fontSize} unit="px" onChange={(value) => setReading({ fontSize: value })} {...HADITH_FONT_SIZE} />

            <SliderField id="hadith-line-height" label={t("setting_line_height")} value={lineHeight} unit="×" onChange={(value) => setReading({ lineHeight: value })} {...HADITH_LINE_HEIGHT} />

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-font-family">{t("setting_font_family")}</Label>
                <FontFamilySelect
                    id="hadith-font-family"
                    value={fontFamily}
                    onChange={(font) => setReading({ fontFamily: font })}
                    fonts={fonts}
                    sample={FONT_SAMPLE}
                    sampleDir="rtl"
                    sampleLang="ar"
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-background">{t("setting_background")}</Label>
                <ColorSelect id="hadith-background" value={backgroundColor} onChange={(color) => setReading({ backgroundColor: color })} />
                {!backgroundColor && <p className="text-xs text-muted-foreground">{t("setting_background_hint")}</p>}
            </div>

            <Button type="button" variant="secondary" onClick={resetReading} disabled={isDefault}>{t("reset_settings")}</Button>
        </CollapsibleSideCard>
    )
}
