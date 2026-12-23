"use client";
import { useId, type ChangeEvent, type FocusEvent } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/shared/shadcn-ui/input";
import { Label } from "@/components/shared/shadcn-ui/label";
import { cn } from "@/shared/lib/cn";

export type DurationUnitT = "days" | "hours" | "minutes" | "seconds";

const MS: Record<DurationUnitT, number> = { days: 86_400_000, hours: 3_600_000, minutes: 60_000, seconds: 1000 };
/** The units in the order they are shown (the largest first). */
const ORDER: DurationUnitT[] = ["days", "hours", "minutes", "seconds"];
/** The most each unit holds before the next larger unit takes over (days: no limit). */
const MAX: Record<DurationUnitT, number | undefined> = { days: undefined, hours: 23, minutes: 59, seconds: 59 };

/** A duration (ms) split in the shown units; the first shown unit takes the rest (no days field: hours over 23). */
export function splitDuration(ms: number, units: DurationUnitT[] = ORDER): Record<DurationUnitT, number> {
    const parts: Record<DurationUnitT, number> = { days: 0, hours: 0, minutes: 0, seconds: 0 };
    let rest = Math.max(0, Math.floor(ms / 1000) * 1000);
    for (const unit of ORDER.filter((u) => units.includes(u))) {
        parts[unit] = Math.floor(rest / MS[unit]);
        rest -= parts[unit] * MS[unit];
    }
    return parts;
}

export const joinDuration = (parts: Record<DurationUnitT, number>): number =>
    ORDER.reduce((sum, unit) => sum + (parts[unit] || 0) * MS[unit], 0);

// The arrows of a number input are useless on touch screens and push the centered digits aside.
const NUMBER_INPUT_CLASS =
    "text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

type Props = {
    /** The duration in milliseconds (seconds are the smallest unit shown). */
    value: number;
    onChange: (ms: number) => void;
    /** The fields shown (default: days, hours, minutes, seconds). */
    units?: DurationUnitT[];
    disabled?: boolean;
    invalid?: boolean;
    className?: string;
    /** Prefix of the ids of the fields (a label elsewhere can point at `${id}-days`...). */
    id?: string;
};

/**
 * Number fields of a duration: days, hours, minutes, seconds (or some of them). The largest shown unit has no
 * limit; the others stop at 23 / 59 / 59. A cleared field is 0. Texts live in common.json (`time_<unit>`).
 * Used by every form that sets a time (progress tracker tasks, stopwatch timers...).
 */
export function DurationInput({ value, onChange, units = ORDER, disabled, invalid, className, id }: Props) {
    const { t } = useTranslation("common");
    const autoId = useId();
    const base = id ?? autoId;
    const shown = ORDER.filter((unit) => units.includes(unit));
    const parts = splitDuration(value, shown);

    const change = (unit: DurationUnitT) => (e: ChangeEvent<HTMLInputElement>): void => {
        const raw = e.target.valueAsNumber;
        const whole = Number.isFinite(raw) ? Math.max(0, Math.trunc(raw)) : 0;
        // the largest shown unit has no limit, the others their own
        const max = unit === shown[0] ? undefined : MAX[unit];
        onChange(joinDuration({ ...parts, [unit]: max === undefined ? whole : Math.min(whole, max) }));
    };

    // Select the digits on focus, so typing replaces the old value instead of being appended to it.
    const selectValue = (e: FocusEvent<HTMLInputElement>): void => e.currentTarget.select();

    return (
        // A duration is always read left to right (like the digits of the timers), whatever the language is.
        // centered: the fields keep one width, whatever the width of the form
        <div dir="ltr" className={cn("flex w-full flex-wrap justify-center gap-2", className)}>
            {shown.map((unit, i) => (
                <div key={unit} className="flex w-20 flex-col gap-1.5">
                    <Label htmlFor={`${base}-${unit}`} className="text-center">
                        {t(`time_${unit}`)}
                    </Label>
                    <Input
                        id={`${base}-${unit}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={i === 0 ? undefined : MAX[unit]}
                        step={1}
                        value={parts[unit]}
                        disabled={disabled}
                        aria-invalid={invalid || undefined}
                        onFocus={selectValue}
                        onChange={change(unit)}
                        className={NUMBER_INPUT_CLASS}
                    />
                </div>
            ))}
        </div>
    );
}
