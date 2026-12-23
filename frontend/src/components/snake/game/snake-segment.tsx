'use client';
import { Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui";

interface SegmentProps<T extends string> {
    label: string;
    value: T;
    options: T[];
    onChange: (value: T) => void;
    getLabel: (value: T) => string;
    dir: "ltr" | "rtl";
}

/** A row of choices (shadcn Tabs used as a segmented control): mode, level, board size. */
export function Segment<T extends string>({ label, value, options, onChange, getLabel, dir }: SegmentProps<T>) {
    return (
        <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
            <Tabs value={value} onValueChange={(next) => onChange(next as T)} dir={dir}>
                <TabsList className="grid h-auto w-full auto-cols-fr grid-flow-col">
                    {options.map((option) => (
                        <TabsTrigger key={option} value={option} className="py-2 font-semibold">
                            {getLabel(option)}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
        </div>
    );
}

export const MODES = ["play", "training"] as const;
export const LEVELS = ["easy", "middle", "hard"] as const;
export const SIZES = ["small", "normal", "large"] as const;
