"use client";

import { cn } from "@/shared/lib";
import { STRENGTH_COLORS } from "../constants";
import type { StrengthLevel } from "../types";

type Props = {
    score: StrengthLevel;
    /** false while the field is empty: all segments stay grey. */
    active: boolean;
    label: string;
};

/** Five segments filled up to the strength level. */
export function StrengthMeter({ score, active, label }: Props) {
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={active ? score : 0}
            className="flex gap-1.5"
        >
            {[0, 1, 2, 3, 4].map((i) => (
                <div
                    key={i}
                    className={cn("h-2 flex-1 rounded-full bg-muted transition-colors", active && i <= score && STRENGTH_COLORS[score])}
                />
            ))}
        </div>
    );
}
