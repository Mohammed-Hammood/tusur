'use client';
import { cn } from "@/shared/lib/cn";

/**
 * Background colour picker of the games (the colour behind the board while playing).
 * Drawn with the site theme (card, border, main colour), like the other settings cards.
 */

export const BG_COLORS = [
    { key: "white", value: "#ffffff", light: true },
    { key: "black", value: "#000000", light: false },
    { key: "silver", value: "#c0c0c0", light: true },
    { key: "grey", value: "#808080", light: false },
    { key: "dark_red", value: "#8b0000", light: false },
    { key: "dark_teal", value: "rgb(4 47 46)", light: false }, // = Tailwind teal-950
] as const;

export type BgColor = (typeof BG_COLORS)[number];

export const DEFAULT_BG: BgColor = BG_COLORS[5];

interface Props {
    value: BgColor;
    onChange: (color: BgColor) => void;
    /** translated heading, e.g. "Background color" */
    title: string;
    /** translated colour name for a colour key */
    getLabel: (key: BgColor["key"]) => string;
}

export function BackgroundPicker({ value, onChange, title, getLabel }: Props) {
    return (
        <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</span>
            <div className="grid grid-cols-2 gap-2">
                {BG_COLORS.map((c) => {
                    const active = value.key === c.key;
                    return (
                        <button
                            key={c.key}
                            type="button"
                            onClick={() => onChange(c)}
                            aria-pressed={active}
                            className={cn(
                                "flex min-w-0 items-center gap-2 rounded-md border px-2.5 py-2 text-start text-sm transition-colors",
                                "hover:border-highlight focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                active ? "border-highlight bg-highlight/10 font-semibold" : "border-border",
                            )}
                        >
                            <span
                                aria-hidden
                                className="inline-block size-4 shrink-0 rounded-full ring-1 ring-black/20"
                                style={{ backgroundColor: c.value }}
                            />
                            <span className="truncate">{getLabel(c.key)}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
