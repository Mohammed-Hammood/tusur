"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePathname, useRouter } from "next/navigation";
import { RiCheckLine, RiLoader4Line } from "react-icons/ri";
import { Flag, type FlagName } from "@/components/shared/icons";
import { useModalBusy } from "@/components/shared/modal-shell";
import { Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib/cn";
import i18nConfig from "@/shared/i18n";
import { LOCALE_NAMES } from "@/shared/constants/locale-names";

type LanguageFormPropsT = {
    onClose: () => void;
};

/** The title is written in the language itself (LOCALE_NAMES), so it is never translated. */
const LANGUAGES: { title: string; lng: LocaleT; flag: FlagName; text: string }[] = [
    { title: LOCALE_NAMES.ru, lng: "ru", flag: "russia", text: "language_russian" },
    { title: LOCALE_NAMES.en, lng: "en", flag: "united-kingdom", text: "language_english" },
    { title: LOCALE_NAMES.ar, lng: "ar", flag: "iraq", text: "language_arabic" },
    { title: LOCALE_NAMES.fa, lng: "fa", flag: "iran", text: "language_persian" },
    { title: LOCALE_NAMES.es, lng: "es", flag: "spain", text: "language_spanish" },
];

const NAVIGATION_TIMEOUT_MS = 5000;

/** Returns the locale found in the first URL segment, or the default locale (unprefixed URL). */
function getLocaleFromPath(pathname: string): LocaleT {
    const first = pathname.split("/")[1] as LocaleT;
    return i18nConfig.locales.includes(first) ? first : i18nConfig.defaultLocale;
}

/**
 * Persists the chosen language for the middleware. `Secure` cookies are rejected on plain http,
 * which made the middleware fall back to the old locale.
 */
function saveLocaleCookie(language: LocaleT): void {
    const secure = window.location.protocol === "https:" ? ";Secure" : "";
    document.cookie = `NEXT_LOCALE=${language};max-age=${30 * 24 * 60 * 60};path=/;SameSite=Lax${secure}`;
}

/** Language picker (double-click a language to save it at once). Saving stores the choice in the NEXT_LOCALE cookie and opens the same page in the new language. */
export function LanguageForm({ onClose }: LanguageFormPropsT) {
    const { t } = useTranslation("common");
    const router = useRouter();
    const pathname = usePathname() || "/";
    const currentLocale = getLocaleFromPath(pathname);
    // The form is mounted each time the modal opens, so it always starts from the language of the page.
    const [selected, setSelected] = useState<LocaleT>(currentLocale);
    const [loading, setLoading] = useState(false);
    const openedLocale = useRef(currentLocale);

    useModalBusy(loading);

    // The page is in the new language: the modal has done its job.
    useEffect(() => {
        if (currentLocale !== openedLocale.current) onClose();
    }, [currentLocale, onClose]);

    // Safety net in case the navigation never completes.
    useEffect(() => {
        if (!loading) return;
        const id = setTimeout(() => setLoading(false), NAVIGATION_TIMEOUT_MS);
        return () => clearTimeout(id);
    }, [loading]);

    /** Saves `language`: the selected one (Save button), or the row that was double-clicked. */
    const save = (language: LocaleT): void => {
        if (language === currentLocale || loading) return;
        try {
            saveLocaleCookie(language);

            // Remove the current locale segment (if any) and add the new one.
            const parts = pathname.split("/"); // ["", "ru", "foo"]
            if (i18nConfig.locales.includes(parts[1] as LocaleT)) parts.splice(1, 1);
            const rest = parts.join("/");
            const newPath = `/${language}${rest === "/" ? "" : rest}${window.location.search}${window.location.hash}`;

            setLoading(true);
            router.push(newPath);
        } catch (error) {
            console.error("Error changing language:", error);
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-3 pb-2">
            {/* the rows run from edge to edge of the modal: no padding around the list */}
            <div role="radiogroup" aria-label={t("language_title")} className="flex flex-col">
                {LANGUAGES.map((item) => {
                    const isSelected = selected === item.lng;
                    return (
                        // `dir="ltr"` on purpose: every row looks the same in every language (flag on the left, names on the right).
                        <button
                            key={item.lng}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            lang={item.lng}
                            dir="ltr"
                            onClick={() => setSelected(item.lng)}
                            onDoubleClick={() => {
                                setSelected(item.lng);
                                save(item.lng);
                            }}
                            className={cn(
                                "flex w-full items-center justify-between gap-4 bg-transparent px-4 py-3 transition-colors",
                                "hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                                isSelected && "bg-accent text-primary",
                            )}
                        >
                            {/* flags have different proportions (4:3 and 7:4): the fixed box keeps every row the same height */}
                            <span className="relative flex h-12 w-16 shrink-0 items-center justify-center">
                                <Flag name={item.flag} className="h-auto max-h-full w-16 max-w-full rounded-md shadow-md ring-1 ring-black/10" />
                                {isSelected && (
                                    <span className="absolute -inset-e-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                                        <RiCheckLine aria-hidden className="h-3.5 w-3.5" />
                                    </span>
                                )}
                            </span>
                            <span className="flex min-w-0 flex-col items-end gap-0.5 text-end">
                                <span dir="auto" className="text-base font-semibold leading-tight">{item.title}</span>
                                <span dir="auto" className="text-xs text-muted-foreground">{t(item.text)}</span>
                            </span>
                        </button>
                    );
                })}
            </div>

            <Button type="button" className="mx-2 gap-2" onClick={() => save(selected)} disabled={selected === currentLocale || loading}>
                {loading && <RiLoader4Line aria-hidden className="h-4 w-4 animate-spin" />}
                {t("language_save")}
            </Button>
        </div>
    );
}
