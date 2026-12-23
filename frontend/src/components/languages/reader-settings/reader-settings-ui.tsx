"use client"
import { FontFamilySelect } from "@/components/shared/font-family-select"
import { TranslatorSelect } from "@/components/shared/translator"
import { LanguageSelect } from "@/components/shared/language-select"
import { useTranslation } from "react-i18next"
import { RiAddLine, RiSubtractLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Button, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch } from "@/components/shared/shadcn-ui"
import { DEFAULT_READER_SETTINGS, READER_FONT_SIZE, READER_LINE_HEIGHTS, READER_THEMES, READER_WIDTH, VOICE_SOURCES } from "@/shared/constants"
import type { ReaderThemeT, VoiceSourceT } from "@/shared/types"
import { useReaderStore } from "../store"

type StepperProps = {
    label: string
    value: number
    unit: string
    min: number
    max: number
    step: number
    /** -1 or +1: the new value is computed from the latest saved one (fast clicks are not lost) */
    onStep: (direction: -1 | 1) => void
    decreaseLabel: string
    increaseLabel: string
}



/** − value + */
function Stepper({ label, value, unit, min, max, onStep, decreaseLabel, increaseLabel }: StepperProps) {
    return (
        <div className="flex items-center justify-between gap-3">
            <Label>{label}</Label>
            <div className="flex items-center gap-1" dir="ltr">
                <Button type="button" variant="outline" size="icon" className="size-8" disabled={value <= min}
                    onClick={() => onStep(-1)} title={decreaseLabel} aria-label={decreaseLabel}>
                    <RiSubtractLine aria-hidden />
                </Button>
                <span className="min-w-16 text-center text-sm tabular-nums" aria-live="polite">{value}{unit}</span>
                <Button type="button" variant="outline" size="icon" className="size-8" disabled={value >= max}
                    onClick={() => onStep(1)} title={increaseLabel} aria-label={increaseLabel}>
                    <RiAddLine aria-hidden />
                </Button>
            </div>
        </div>
    )
}

/** Settings of the lesson reader: font size, text width, font, translator, translation language and auto-scroll. Saved on this device. */
export function ReaderSettings() {
    const { t, i18n } = useTranslation("languages")
    const settings = useReaderStore((state) => state.settings)
    const updateSettings = useReaderStore((state) => state.updateSettings)
    const resetSettings = useReaderStore((state) => state.resetSettings)
    // read the latest value from the store, not the one of this render
    const step = (key: "fontSize" | "width", { min, max, step: size }: { min: number; max: number; step: number }) => (direction: -1 | 1) => {
        const current = useReaderStore.getState().settings[key]
        updateSettings({ [key]: Math.min(max, Math.max(min, current + direction * size)) })
    }
    const isDefault = (Object.keys(DEFAULT_READER_SETTINGS) as (keyof typeof settings)[]).every((key) => settings[key] === DEFAULT_READER_SETTINGS[key])

    return (
        <CollapsibleSideCard title={t("settings_title")} label={t("settings_title")}>
            <Stepper
                label={t("font_size")}
                value={settings.fontSize}
                unit="px"
                {...READER_FONT_SIZE}
                onStep={step("fontSize", READER_FONT_SIZE)}
                decreaseLabel={t("font_size_decrease")}
                increaseLabel={t("font_size_increase")}
            />
            <Stepper
                label={t("text_width")}
                value={settings.width}
                unit="px"
                {...READER_WIDTH}
                onStep={step("width", READER_WIDTH)}
                decreaseLabel={t("text_width_decrease")}
                increaseLabel={t("text_width_increase")}
            />

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="reader-line-height">{t("line_height")}</Label>
                    <Select value={String(settings.lineHeight)} onValueChange={(value) => updateSettings({ lineHeight: Number(value) })}>
                        <SelectTrigger id="reader-line-height" className="w-full border border-solid border-input"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {READER_LINE_HEIGHTS.map((value, i) => (
                                <SelectItem key={value} value={String(value)}>{t(["line_height_compact", "line_height_normal", "line_height_relaxed"][i])}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="reader-theme">{t("reader_theme")}</Label>
                    <Select value={settings.readerTheme} onValueChange={(value) => updateSettings({ readerTheme: value as ReaderThemeT })}>
                        <SelectTrigger id="reader-theme" className="w-full border border-solid border-input"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {READER_THEMES.map((theme) => <SelectItem key={theme} value={theme}>{t(`reader_theme_${theme}`)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="reader-font">{t("font_family")}</Label>
                <FontFamilySelect withSiteFont id="reader-font" value={settings.fontFamily} onChange={(fontFamily) => updateSettings({ fontFamily })} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="reader-translator">{t("translator")}</Label>
                <TranslatorSelect id="reader-translator" value={settings.translator} onChange={(translator) => updateSettings({ translator })} />
                <p className="text-xs text-muted-foreground">{t(`translator_${settings.translator}_hint`)}</p>
            </div>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="reader-translate-to">{t("translate_to")}</Label>
                <LanguageSelect
                    id="reader-translate-to"
                    value={settings.translateTo ?? (i18n.language as LocaleT)}
                    onChange={(language) => updateSettings({ translateTo: language === i18n.language ? null : language as LocaleT })}
                />
                <p className="text-xs text-muted-foreground">{t("translate_to_hint")}</p>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="reader-voice">{t("voice_source")}</Label>
                <Select value={settings.voiceSource} onValueChange={(value) => updateSettings({ voiceSource: value as VoiceSourceT })}>
                    <SelectTrigger id="reader-voice" className="w-full border border-solid border-input"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {VOICE_SOURCES.map((source) => <SelectItem key={source} value={source}>{t(`voice_source_${source}`)}</SelectItem>)}
                    </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{t("voice_hint")}</p>
            </div>

            <div className="flex items-center justify-between gap-3">
                <Label htmlFor="reader-autoscroll">{t("auto_scroll")}</Label>
                <Switch id="reader-autoscroll" checked={settings.autoScroll} onCheckedChange={(autoScroll) => updateSettings({ autoScroll })} />
            </div>

            <Button type="button" variant="secondary" onClick={resetSettings} disabled={isDefault}>{t("reset_settings")}</Button>
        </CollapsibleSideCard>
    )
}
