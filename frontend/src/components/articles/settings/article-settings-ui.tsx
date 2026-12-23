"use client"
import { useTranslation } from "react-i18next"
import Link from "next/link"
import { RiEditLine, RiShareLine, RiTranslate2 } from "react-icons/ri"
import { ARTICLE_FONT_SIZE, ARTICLE_LINE_HEIGHT, ARTICLE_WIDTH, type ArticleSettingsT } from "../hooks"
import { ColorSelect } from "@/components/shared/color-select"
import { FontFamilySelect } from "@/components/shared/font-family-select"
import { LanguageSelect, toLanguageCode, type ContentLanguageT } from "@/components/shared/language-select"
import { TranslatorSelect } from "@/components/shared/translator"
import { Button, Label, Slider } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard, ControlPanelCard } from "@/components/shared/side-card"

type Props = {
    settings: ArticleSettingsT
    onChange: (patch: Partial<ArticleSettingsT>) => void
    onReset: () => void
    isDefault: boolean
}

type SliderFieldProps = {
    id: string
    label: string
    value: number
    unit?: string
    min: number
    max: number
    step: number
    onChange: (value: number) => void
}

function SliderField({ id, label, value, unit = "", min, max, step, onChange }: SliderFieldProps) {
    return (
        <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
                <Label htmlFor={id}>{label}</Label>
                <span dir="ltr" className="text-xs tabular-nums text-muted-foreground">{Number.isInteger(step) ? value : value.toFixed(2)}{unit}</span>
            </div>
            <Slider
                id={id}
                aria-label={label}
                value={[value]}
                min={min}
                max={max}
                step={step}
                onValueChange={([next]) => onChange(next)}
            />
        </div>
    )
}

type ActionsProps = {
    onShare: () => void
    /** Pass only for admins - shows the "Edit" button. */
    onEdit?: () => void
    /** The article in the language reader (only for the languages it teaches). */
    lessonHref?: string
}

/** Share / Edit buttons of the article page, in the "Control panel" card (never in the settings card). */
export function ArticleActions({ onShare, onEdit, lessonHref }: ActionsProps) {
    const { t } = useTranslation()
    const { t: tl } = useTranslation("articles")

    return (
        <ControlPanelCard>
            <div className="flex gap-2">
                <Button type="button" variant="outline" className="flex-1 gap-2" onClick={onShare}>
                    <RiShareLine aria-hidden /> {t("share")}
                </Button>
                {onEdit && (
                    <Button type="button" variant="outline" className="flex-1 gap-2" onClick={onEdit}>
                        <RiEditLine aria-hidden /> {t("edit")}
                    </Button>
                )}
            </div>
            {lessonHref && (
                <Button asChild variant="outline" className="mt-2 w-full gap-2">
                    <Link href={lessonHref}><RiTranslate2 aria-hidden /> {tl("read_as_lesson")}</Link>
                </Button>
            )}
        </ControlPanelCard>
    )
}

/**
 * Collapsible side card with the reading settings of the article page.
 * Every change is applied to the article immediately; "Reset" returns the defaults.
 */
export function ArticleSettings({ settings, onChange, onReset, isDefault }: Props) {
    const { t, i18n } = useTranslation()
    const { maxWidth, fontSize, backgroundColor, fontColor, fontFamily, lineHeight, translator, translateTo } = settings
    // "ui": the interface language
    const targetLanguage: ContentLanguageT = translateTo === "ui" ? (toLanguageCode(i18n.language) ?? "en") : (translateTo as ContentLanguageT)

    return (
        <CollapsibleSideCard title={t("settings")} label={t("settings")}>
            <SliderField
                id="article-width"
                label={t("width")}
                value={maxWidth}
                unit="px"
                onChange={value => onChange({ maxWidth: value })}
                {...ARTICLE_WIDTH}
            />

            <SliderField
                id="article-font-size"
                label={t("font_size")}
                value={fontSize}
                unit="px"
                onChange={value => onChange({ fontSize: value })}
                {...ARTICLE_FONT_SIZE}
            />

            <SliderField
                id="article-line-height"
                label={t("line_height")}
                value={lineHeight}
                unit="×"
                onChange={value => onChange({ lineHeight: value })}
                {...ARTICLE_LINE_HEIGHT}
            />

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="article-font-family">{t("font_family")}</Label>
                <FontFamilySelect withSiteFont id="article-font-family" value={fontFamily} onChange={font => onChange({ fontFamily: font })} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="article-background-color">{t("background_color")}</Label>
                <ColorSelect id="article-background-color" value={backgroundColor} onChange={color => onChange({ backgroundColor: color })} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="article-font-color">{t("font_color")}</Label>
                <ColorSelect id="article-font-color" value={fontColor} onChange={color => onChange({ fontColor: color })} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="article-translator">{t("translator")}</Label>
                <TranslatorSelect id="article-translator" value={translator} onChange={provider => onChange({ translator: provider })} />
                <p className="text-xs text-muted-foreground">{t(`translator_${translator}_hint`, { ns: "common" })}</p>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="article-translate-to">{t("translate_to")}</Label>
                <LanguageSelect
                    id="article-translate-to"
                    value={targetLanguage}
                    onChange={language => onChange({ translateTo: language === toLanguageCode(i18n.language) ? "ui" : language })}
                />
                <p className="text-xs text-muted-foreground">{t("translate_to_hint")}</p>
            </div>

            <Button type="button" variant="secondary" onClick={onReset} disabled={isDefault}>
                {t("reset_settings")}
            </Button>
        </CollapsibleSideCard>
    )
}
