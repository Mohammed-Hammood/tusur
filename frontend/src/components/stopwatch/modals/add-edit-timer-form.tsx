"use client";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui";
import type { TimerKindT, TimerValuesT } from "../lib/timers";
import { ColorSelect } from "@/components/shared/color-select";
import { DurationInput } from "@/components/shared/duration-input";

const NAME_MAX_LENGTH = 50;
const MS_IN_HOUR = 3_600_000;
// The form is inside the modal: the list of the select must open above it.
const SELECT_LIST = "z-200 max-h-72";

// The messages of the schema are keys of stopwatch.json.
const NAME_ERROR = "timer_error_name";
const TIME_ERROR = "timer_error_time";

const DURATION_ERROR = "timer_error_duration";
/** The limits of the API: a countdown lasts at most 1000 hours, a stopwatch shows at most 100 000 hours. */
const MAX_COUNTDOWN_MS = 1000 * MS_IN_HOUR;
const MAX_STOPWATCH_MS = 100_000 * MS_IN_HOUR;

const schema = z
    .object({
        name: z.string().trim().min(1, NAME_ERROR).max(NAME_MAX_LENGTH, NAME_ERROR),
        kind: z.enum(["stopwatch", "countdown"]),
        /** The time (a stopwatch) or the duration (a countdown), in milliseconds. */
        ms: z.number({ invalid_type_error: TIME_ERROR }).int(TIME_ERROR).min(0, TIME_ERROR),
        color: z.string().min(1),
    })
    // a countdown must last at least one second
    .refine((v) => v.kind === "stopwatch" || v.ms >= 1000, { message: DURATION_ERROR, path: ["ms"] })
    .refine((v) => v.ms <= (v.kind === "countdown" ? MAX_COUNTDOWN_MS : MAX_STOPWATCH_MS), { message: TIME_ERROR, path: ["ms"] });

type FormValuesT = z.infer<typeof schema>;


export type AddEditTimerFormPropsT = {
    onClose: () => void;
    /** The timer to edit. Without it the form creates a new timer. */
    timer?: TimerValuesT | null;
    onSubmit: (values: TimerValuesT) => void;
};

function FieldError({ message }: { message?: string }): JSX.Element | null {
    const { t } = useTranslation("stopwatch");
    return message ? (
        <p role="alert" className="text-xs text-destructive">
            {t(message)}
        </p>
    ) : null;
}

/** Black of the shared palette (older timers keep their color name, e.g. "darkblue"). */
const DEFAULT_COLOR = "#000000";

const KINDS: TimerKindT[] = ["stopwatch", "countdown"];

/**
 * Add / edit a timer: name, kind, time and the colour of the name. Texts live in stopwatch.json.
 * A stopwatch: the time fields are the time it shows. A countdown: they are its duration (it starts full again).
 */
export function AddEditTimerForm({ onClose, timer, onSubmit }: AddEditTimerFormPropsT): JSX.Element {
    const { t } = useTranslation("stopwatch");
    const msec = timer?.kind === "countdown" ? timer.durationMs : (timer?.msec ?? 0);

    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValuesT>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: timer?.name ?? "",
            ms: Math.floor(msec / 1000) * 1000,
            color: timer?.color ?? DEFAULT_COLOR,
            kind: timer?.kind ?? "stopwatch",
        },
    });
    const kind = useWatch({ control, name: "kind" });

    const submit = (values: FormValuesT): void => {
        const { ms } = values;
        onSubmit(
            values.kind === "countdown"
                ? { name: values.name, color: values.color, kind: "countdown", durationMs: ms, msec: 0 }
                : { name: values.name, color: values.color, kind: "stopwatch", durationMs: 0, msec: ms }
        );
        onClose();
    };

    const timeError = errors.ms?.message;

    return (
        <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-4 p-2">
            <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="timer-name">{t("timer_name")}</Label>
                    <span className="text-xs text-muted-foreground">{t("timer_name_hint")}</span>
                </div>
                <Input
                    id="timer-name"
                    maxLength={NAME_MAX_LENGTH}
                    autoComplete="off"
                    autoFocus
                    aria-invalid={!!errors.name}
                    {...register("name")}
                />
                <FieldError message={errors.name?.message} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="timer-kind">{t("timer_kind")}</Label>
                <Controller
                    control={control}
                    name="kind"
                    render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger id="timer-kind">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className={SELECT_LIST}>
                                {KINDS.map((value) => (
                                    <SelectItem key={value} value={value}>{t(`timer_kind_${value}`)}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">{t(kind === "countdown" ? "timer_duration" : "timer_time")}</span>
                <Controller
                    control={control}
                    name="ms"
                    render={({ field }) => (
                        <DurationInput id="timer-time" value={field.value} onChange={field.onChange} invalid={!!errors.ms} />
                    )}
                />
                <FieldError message={timeError} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="timer-color">{t("timer_font_color")}</Label>
                <Controller
                    control={control}
                    name="color"
                    render={({ field }) => <ColorSelect id="timer-color" value={field.value} onChange={field.onChange} />}
                />
            </div>

            <div className="flex flex-wrap gap-2 border-t pt-3">
                <Button type="submit">{t("timer_save")}</Button>
                <Button type="button" variant="ghost" onClick={onClose}>
                    {t("timer_cancel")}
                </Button>
            </div>
        </form>
    );
}
