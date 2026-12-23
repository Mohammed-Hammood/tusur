"use client"
import { useTranslation } from "react-i18next";
import { useSettingsStore } from "@/shared/store";
import { RiArrowUpDoubleLine } from "react-icons/ri";
import { useScrollValue } from "@/components/shared/hooks";
import { cn } from "@/shared/lib";

/** The button appears after the page is scrolled down by this many pixels. */
const SHOW_AFTER = 400;

const isScrolled = (scrollTop: number): boolean => scrollTop > SHOW_AFTER;

export function ScrollToTop(): JSX.Element | null {
    const { t } = useTranslation("common");
    const { isVisible: isEnabled } = useSettingsStore((s) => s.settings.scrollToTop);
    const isVisible = useScrollValue(isScrolled, false);

    if (!isEnabled) return null;

    const scrollToTop = (): void => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <button
            type="button"
            onClick={scrollToTop}
            aria-label={t("scroll_to_top")}
            title={t("scroll_to_top")}
            tabIndex={isVisible ? 0 : -1}
            className={cn(
                "fixed bottom-[30px] inset-e-[50px] z-101 flex select-none items-center justify-center rounded-full bg-card p-2.5 shadow-md text-card-foreground",
                "transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                isVisible ? "opacity-30" : "pointer-events-none opacity-0"
            )}
        >
            <RiArrowUpDoubleLine aria-hidden className="size-4" />
        </button>
    );
}
