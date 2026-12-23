"use client"
import { useTranslation } from "react-i18next"
import { RiTranslate2 } from "react-icons/ri"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import { Flag } from "@/components/shared/icons"
import { cn } from "@/shared/lib/cn"
import { CONTENT_LANGUAGES, languageFlag, languageLabelKey, type ContentLanguageT } from "./languages"

export const ALL_LANGUAGES = "all"
export type LanguageSelectValueT = ContentLanguageT | typeof ALL_LANGUAGES

type Size = "md" | "lg"

const FLAG_CLASS: Record<Size, string> = {
    md: "h-auto w-6 shrink-0 rounded-[3px] shadow-xs ring-1 ring-black/10",
    lg: "h-auto w-7 shrink-0 rounded-[3px] shadow-xs ring-1 ring-black/10",
}

/** The flag and the translated name of a language ("all": a translate icon and "All languages"). Usable outside the select (chips). */
export function LanguageLabel({ language, flagClassName, className }: { language: LanguageSelectValueT; flagClassName?: string; className?: string }) {
    const { t } = useTranslation("common")
    return (
        <span className={cn("flex items-center gap-2", className)}>
            {language === ALL_LANGUAGES
                ? <RiTranslate2 className="size-4 shrink-0 opacity-70" aria-hidden />
                : <Flag name={languageFlag(language)} className={flagClassName ?? FLAG_CLASS.md} />}
            {language === ALL_LANGUAGES ? t("language_all") : t(languageLabelKey(language))}
        </span>
    )
}

type Props = {
    value: LanguageSelectValueT
    onChange: (value: LanguageSelectValueT) => void
    /** The languages to list (default: the five content languages). */
    languages?: readonly ContentLanguageT[]
    /** Adds "All languages" first (filters). */
    withAll?: boolean
    /** "lg": bigger rows (forms). */
    size?: Size
    id?: string
    disabled?: boolean
    className?: string
    "aria-label"?: string
}

/**
 * Picker of a content language, with flags (articles, quotes, trackers...). Values are the codes of the new API
 * ("en", "ar"...). The list opens above modals.
 */
export function LanguageSelect({
    value,
    onChange,
    languages = CONTENT_LANGUAGES,
    withAll = false,
    size = "md",
    id,
    disabled,
    className,
    "aria-label": ariaLabel,
}: Props) {
    const { i18n } = useTranslation("common")
    const items: LanguageSelectValueT[] = withAll ? [ALL_LANGUAGES, ...languages] : [...languages]

    return (
        <Select dir={i18n.dir(i18n.language)} value={value} onValueChange={(v) => onChange(v as LanguageSelectValueT)} disabled={disabled}>
            <SelectTrigger id={id} aria-label={ariaLabel} className={cn("w-full border border-solid border-input", className)}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-200 max-h-72">
                {items.map((item) => (
                    <SelectItem key={item} value={item} className={size === "lg" ? "py-2 text-base" : undefined}>
                        <LanguageLabel language={item} flagClassName={FLAG_CLASS[size]} className={size === "lg" ? "gap-2.5" : undefined} />
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
