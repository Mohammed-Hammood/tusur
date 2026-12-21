"use client"
import { useEffect, useState } from "react";

/**
 * Subscribes to window scrolling and returns a value derived from the scroll position.
 * - the listener is passive, throttled with requestAnimationFrame and removed on unmount;
 * - state only changes when the derived value changes, so components re-render as little as possible.
 *
 * @param selector receives the current scrollTop and the maximum scrollable distance (both in px).
 *                 It should be a stable function (defined outside the component or memoized).
 */
export function useScrollValue<T>(selector: (scrollTop: number, maxScroll: number) => T, initial: T): T {
    const [value, setValue] = useState<T>(initial);

    useEffect(() => {
        let frame = 0;

        const update = (): void => {
            frame = 0;
            const { documentElement, body } = document;
            const scrollTop = window.scrollY || documentElement.scrollTop || body.scrollTop || 0;
            const maxScroll = Math.max(documentElement.scrollHeight - documentElement.clientHeight, 0);
            setValue(selector(scrollTop, maxScroll));
        };

        const onScroll = (): void => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, [selector]);

    return value;
}
