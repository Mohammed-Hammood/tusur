"use client"
import { useSyncExternalStore } from "react";
import { useSettingsStore } from "@/shared/store";
import { useScrollValue } from "@/components/shared/hooks";

/** Scrolled part of the page, from 0 to 100 (0 when the page does not scroll). */
const getPercentage = (scrollTop: number, maxScroll: number): number =>
    maxScroll > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100))) : 0;

const subscribeNothing = () => () => {};

export const ProgressBar: React.FC = (): JSX.Element | null => {
    const { isVisible, backgroundColor, opacity } = useSettingsStore((s) => s.settings.progressBar);
    const percentage = useScrollValue(getPercentage, 0);
    // The colour and visibility come from the visitor's saved settings, which the server can't know for sure,
    // so the bar is drawn only after mount; otherwise its markup differs between server and client (hydration error).
    // false on the server and during hydration, true afterwards
    const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);

    if (!mounted || !isVisible) return null;

    return (
        <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
            className="pointer-events-none fixed inset-x-0 top-[50px] z-[100] h-1 select-none"
        >
            <div
                // the colour is chosen by the visitor at runtime, so it can't be a Tailwind class
                style={{ backgroundColor: typeof backgroundColor === "string" ? backgroundColor : `rgba(${backgroundColor})`, transform: `scaleX(${percentage / 100})`, opacity: (opacity ?? 100) / 100 }}
                className="h-full origin-left transition-transform duration-100 ease-out rtl:origin-right"
            />
        </div>
    );
};
