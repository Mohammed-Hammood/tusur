"use client";

import { Repeat, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
    Label,
    Button,
    Popover,
    PopoverContent,
    PopoverTrigger,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Slider,
    Switch,
} from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { isSurahReciter } from "../lib";
import { REPEAT_TIMES, usePlayerStore, type RepeatMode, type RepeatTimes, useQuranSettingsStore } from "../store";
import { ReciterSelect } from "./reciter-select";

const MODES: RepeatMode[] = ["off", "ayah", "range", "surah"];
const WHOLE_MODES: RepeatMode[] = ["off", "surah"];

const timesLabel = (t: RepeatTimes) => (t === 0 ? "∞" : `${t}×`);

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-flow-col auto-cols-fr gap-1 rounded-lg bg-muted p-1"
    >
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md bg-transparent px-2 py-1.5 text-xs font-medium transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            o.value === value
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Audio settings popover: reciter, repeat (ayah / range / surah × 1,2,3,∞), volume. */
export function AudioSettings() {
  const { t } = useTranslation();
  const track = usePlayerStore((s) => s.track);
  const ayah = usePlayerStore((s) => s.ayah);
  const repeatMode = usePlayerStore((s) => s.repeatMode);
  const repeatTimes = usePlayerStore((s) => s.repeatTimes);
  const repeatPass = usePlayerStore((s) => s.repeatPass);
  const rangeFrom = usePlayerStore((s) => s.rangeFrom);
  const rangeTo = usePlayerStore((s) => s.rangeTo);
  const volume = usePlayerStore((s) => s.volume);
  const reciterId = usePlayerStore((s) => s.reciterId);
  // Whole-surah audio has no ayahs to pick: only "off" or repeat the surah.
  const whole = isSurahReciter(reciterId);
  const { setRepeatMode, setRepeatTimes, setRange, setVolume } =
    usePlayerStore.getState();

  const autoPlayNext = useQuranSettingsStore((s) => s.autoPlayNext);
  const setAutoPlayNext = useQuranSettingsStore((s) => s.setAutoPlayNext);

  const total = track?.total ?? 1;
  const ayahOptions = Array.from({ length: total }, (_, i) => i + 1);
  const repeating = repeatMode !== "off";

  const times = repeatTimes === 0 ? t("audio.unlimited") : `${repeatTimes}×`;
  let summary = t("audio.summary_off");
  if (repeating) {
    const what =
      repeatMode === "ayah"
        ? t("audio.summary_ayah", { n: ayah })
        : repeatMode === "range"
          ? t("audio.summary_range", {
              from: Math.min(rangeFrom, rangeTo),
              to: Math.max(rangeFrom, rangeTo),
            })
          : t("audio.summary_surah");
    summary = `${what} · ${times}`;
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={repeating ? "secondary" : "ghost"}
          size="sm"
          className={cn("h-8 gap-1.5 px-2.5 text-xs", !repeating && "bg-transparent text-inherit")}
          aria-label={t("audio.button")}
        >
          {repeating ? (
            <Repeat className="size-4 text-primary" />
          ) : (
            <SlidersHorizontal className="size-4" />
          )}
          <span className="hidden sm:inline">
            {repeating
              ? `${repeatTimes === 0 ? "∞" : `${repeatPass}/${repeatTimes}`}`
              : t("audio.short")}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="z-1100 flex w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("audio.reciter")}</Label>
          <ReciterSelect side="top" className="w-full" />
        </div>

        <div className="flex flex-col gap-2">
          <Label>{t("audio.repeat")}</Label>
          <Segmented
            label={t("audio.repeat_what")}
            value={repeatMode}
            options={(whole ? WHOLE_MODES : MODES).map((m) => ({ value: m, label: t(`audio.${m}`) }))}
            onChange={setRepeatMode}
          />

          {repeatMode === "range" && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">{t("audio.from")}</span>
              <Select
                value={String(Math.min(rangeFrom, rangeTo))}
                onValueChange={(v) => setRange(Number(v), rangeTo)}
              >
                <SelectTrigger className="h-8 w-20 text-xs" aria-label={t("audio.first_ayah")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top" className="z-1100 max-h-60">
                  {ayahOptions.map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-muted-foreground">{t("audio.to")}</span>
              <Select
                value={String(Math.max(rangeFrom, rangeTo))}
                onValueChange={(v) => setRange(rangeFrom, Number(v))}
              >
                <SelectTrigger className="h-8 w-20 text-xs" aria-label={t("audio.last_ayah")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top" className="z-1100 max-h-60">
                  {ayahOptions.map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Label className="mt-1 text-xs text-muted-foreground">
            {t("audio.times")}
          </Label>
          <Segmented
            label={t("audio.times_aria")}
            value={repeatTimes}
            options={REPEAT_TIMES.map((t) => ({ value: t, label: timesLabel(t) }))}
            onChange={setRepeatTimes}
          />
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {summary}
            {repeating && track && repeatTimes !== 0
              ? ` · ${t("audio.pass", { pass: repeatPass, total: repeatTimes })}`
              : ""}
          </p>
        </div>

        {whole ? (
          <p className="text-xs text-muted-foreground">{t("audio.whole_surah_note")}</p>
        ) : (
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="ap-autoplay">{t("audio.autoplay")}</Label>
            <Switch
              id="ap-autoplay"
              checked={autoPlayNext}
              onCheckedChange={setAutoPlayNext}
            />
          </div>
        )}

        <div className="flex flex-col gap-2 sm:hidden">
          <Label>{t("audio.volume")}</Label>
          <Slider
            aria-label={t("audio.volume")}
            min={0}
            max={1}
            step={0.05}
            value={[volume]}
            onValueChange={([v]) => setVolume(v)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
