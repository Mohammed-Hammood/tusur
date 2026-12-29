"use client";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui";
import { BUNDLED_FONTS, FONT_FAMILIES, fontFamilyStyle, SITE_FONT } from "@/shared/constants/fonts";
import { cn } from "@/shared/lib/cn";

/** One font of the list. The sample is drawn with `family` (a CSS font-family) and/or `className`. */
export type FontOptionT = {
    value: string;
    /** The name shown (in the interface font, so it is always readable). */
    label: string;
    /** CSS font-family of the sample. */
    family?: string;
    /** Classes of the sample (e.g. the Quran fonts set a CSS variable). */
    className?: string;
    /** A short note after the name ("bundled"). */
    note?: string;
};

/** The fonts of the site settings (FONT_FAMILIES); the bundled ones are marked. */
export function useSiteFontOptions(): FontOptionT[] {
    const { t } = useTranslation("common");
    return FONT_FAMILIES.map((font) => ({
        value: font,
        label: font,
        family: font,
        note: BUNDLED_FONTS.includes(font) ? t("font_family_bundled") : undefined,
    }));
}

type Props = {
    value: string;
    onChange: (font: string) => void;
    /** The fonts to choose from (default: the site fonts). */
    fonts?: FontOptionT[];
    /** Adds "Site font" first (SITE_FONT: keeps the font of the global settings). For the reading settings. */
    withSiteFont?: boolean;
    /** The text drawn in each font (default: a short text in the interface language). */
    sample?: string;
    /** Direction and language of the sample (e.g. "rtl" / "ar" for an Arabic sample). */
    sampleDir?: "ltr" | "rtl" | "auto";
    sampleLang?: string;
    /** Classes of the samples (size...). */
    sampleClassName?: string;
    /** Classes of the list (its z-index when it opens above a sheet or modal: the default is above modals). */
    contentClassName?: string;
    id?: string;
    disabled?: boolean;
    className?: string;
    "aria-label"?: string;
};

/** A row of the list (and of the trigger): the name of the font, and how a text looks in it. */
function FontRow({ label, note, sample, sampleStyle, sampleClassName, sampleDir, sampleLang }: {
    label: string;
    note?: string;
    sample: string;
    sampleStyle?: CSSProperties;
    sampleClassName?: string;
    sampleDir?: "ltr" | "rtl" | "auto";
    sampleLang?: string;
}) {
    return (
        <span className="flex w-full min-w-0 items-center justify-between gap-4">
            <span className="flex min-w-0 items-baseline gap-1.5 text-sm">
                <span dir="ltr" className="truncate">{label}</span>
                {note && <span className="shrink-0 text-xs text-muted-foreground">· {note}</span>}
            </span>
            <span dir={sampleDir} lang={sampleLang} className={cn("shrink-0 truncate text-base", sampleClassName)} style={sampleStyle}>
                {sample}
            </span>
        </span>
    );
}

/**
 * Font picker of the site: every option shows the name of the font and a sample text drawn in it, so the
 * visitor sees how the text will look (a font that lacks the letters of the language falls back, and that
 * shows too). Used by the site settings, the reading settings (articles, lessons: with `withSiteFont`) and the
 * Quran (its own `fonts` and an Arabic `sample`). Texts live in common.json.
 */
export function FontFamilySelect({
    value,
    onChange,
    fonts,
    withSiteFont = false,
    sample,
    sampleDir = "auto",
    sampleLang,
    sampleClassName,
    contentClassName,
    id,
    disabled,
    className,
    "aria-label": ariaLabel,
}: Props) {
    const { t, i18n } = useTranslation("common");
    const siteFonts = useSiteFontOptions();
    const options = fonts ?? siteFonts;
    const text = sample ?? t("font_family_sample");
    const row = (option: FontOptionT) => (
        <FontRow
            label={option.label}
            note={option.note}
            sample={text}
            sampleStyle={option.family ? { fontFamily: option.family } : undefined}
            sampleClassName={cn(option.className, sampleClassName)}
            sampleDir={sampleDir}
            sampleLang={sampleLang}
        />
    );

    return (
        <Select dir={i18n.dir(i18n.language)} value={value} onValueChange={onChange} disabled={disabled}>
            {/* `[&>span]:w-full`: the row of the chosen font fills the trigger (the trigger clamps its first span) */}
            <SelectTrigger id={id} aria-label={ariaLabel} className={cn("w-full gap-2 border border-solid border-input [&>span]:w-full", className)}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent className={cn("z-[200] max-h-80", contentClassName)}>
                {withSiteFont && (
                    <>
                        <SelectItem value={SITE_FONT}>
                            {row({ value: SITE_FONT, label: t("font_family_site"), family: fontFamilyStyle(SITE_FONT) })}
                        </SelectItem>
                        <SelectSeparator />
                    </>
                )}
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value} className="py-2">
                        {row(option)}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
