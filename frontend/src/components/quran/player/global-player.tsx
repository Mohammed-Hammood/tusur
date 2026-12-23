"use client";

import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";
import { isSurahReciter } from "../lib";
import { QURAN_CONTENT_COL_CLASS } from "../constants";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from "lucide-react";
import { AudioSettings } from "./audio-settings";
import { DownloadButton } from "./download-button";
import { usePlayerStore } from "../store";
import { useSurahName } from "@/components/quran/hooks";
import { Button, Slider } from "@/components/shared/shadcn-ui";
import { QuranLink as Link } from "../shared";
import { formatClock } from "@/shared/lib/datetime"

/**
 * Persistent player, mounted once in the root layout (see QuranPlayerHost) so audio keeps playing
 * (and stays controllable) on every page.
 */
export function GlobalPlayer() {
  const { t } = useTranslation();
  const names = useSurahName();
  const track = usePlayerStore((s) => s.track);
  const ayah = usePlayerStore((s) => s.ayah);
  const status = usePlayerStore((s) => s.status);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const volume = usePlayerStore((s) => s.volume);
  const reciterId = usePlayerStore((s) => s.reciterId);
  const repeatMode = usePlayerStore((s) => s.repeatMode);
  const repeatTimes = usePlayerStore((s) => s.repeatTimes);
  const repeatPass = usePlayerStore((s) => s.repeatPass);
  const { toggle, next, prev, seek, seekSurah, stop, setVolume } =
    usePlayerStore.getState();

  // While dragging a thumb, show the drag position instead of live time.
  const [drag, setDrag] = useState<number | null>(null);
  const [surahDrag, setSurahDrag] = useState<number | null>(null);

  if (!track) return null;

  const shown = drag ?? currentTime;
  const ayahPercent = duration > 0 ? Math.min(100, (shown / duration) * 100) : 0;
  // Whole-surah audio: the file IS the surah, so progress is just time / duration.
  const whole = isSurahReciter(reciterId);
  const livePercent = whole
    ? ayahPercent
    : ((ayah - 1 + (duration > 0 ? Math.min(1, shown / duration) : 0)) /
        track.total) *
      100;
  const surahPercent = surahDrag ?? livePercent;
  // Ayah under the thumb while dragging the surah bar.
  const surahPreviewAyah = Math.min(
    track.total,
    Math.floor((surahPercent / 100) * track.total) + 1,
  );

  const busy = status === "loading";
  const playing = status === "playing";

  return (
    <>
      {/* Spacer so page content can scroll clear of the fixed bar. */}
      <div aria-hidden className="h-44" />
      <div
        role="region"
        aria-label={t("player.region")}
        className="fixed inset-x-0 bottom-0 z-900 border-t bg-background/95 shadow-[0_-4px_16px_rgb(0_0_0/0.06)] backdrop-blur-sm"
      >
        {/* Whole-surah progress: spans the full width of the player; click or
            drag to jump anywhere in the surah. */}
        {!whole && (
          <Slider
            aria-label={t("player.surah_progress")}
            min={0}
            max={100}
            step={0.1}
            value={[surahPercent]}
            className="h-4 w-full px-0"
            onValueChange={([v]) => setSurahDrag(v)}
            onValueCommit={([v]) => {
              seekSurah(v / 100);
              setSurahDrag(null);
            }}
          />
        )}

        <div className={cn(QURAN_CONTENT_COL_CLASS, "flex flex-col gap-1.5 px-4 pt-0.5 pb-3")}>
          {/* Seekable progress for the current ayah */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
            <span className="w-9 text-end">{formatClock(shown * 1000, { hours: "never" })}</span>
            <Slider
              aria-label={t("player.seek")}
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.1}
              value={[Math.min(shown, duration > 0 ? duration : 1)]}
              disabled={duration <= 0}
              onValueChange={([v]) => setDrag(v)}
              onValueCommit={([v]) => {
                seek(v);
                setDrag(null);
              }}
            />
            <span className="w-9">{formatClock(duration * 1000, { hours: "never" })}</span>
            <span className="w-9 text-end font-medium text-foreground">
              {Math.round(ayahPercent)}%
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <Link
                href={AppRoutes.quran_surah({ surah: track.surah, ayah })}
                className="block truncate text-sm font-medium hover:underline"
              >
                {whole
                  ? t("player.header_surah", {
                      n: track.surah,
                      name: names.name(track.surah),
                    })
                  : t("player.header", {
                      n: track.surah,
                      name: names.name(track.surah),
                      ayah: surahDrag !== null ? surahPreviewAyah : ayah,
                    })}
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                {status === "error" ? (
                  <span className="inline-flex items-center gap-1 text-destructive">
                    <AlertCircle className="size-3" /> {t("player.error")}
                  </span>
                ) : (
                  <>
                    {whole
                      ? t("player.status_surah", { percent: Math.round(surahPercent) })
                      : t("player.status", {
                          ayah,
                          total: track.total,
                          percent: Math.round(surahPercent),
                        })}
                    {repeatMode !== "off" &&
                      ` · ${t("player.repeat", {
                        value: repeatTimes === 0 ? "∞" : `${repeatPass}/${repeatTimes}`,
                      })}`}
                  </>
                )}
              </p>
            </div>

            <Button className="bg-transparent text-inherit"
              variant="ghost"
              size="icon"
              aria-label={whole ? t("player.skip_back") : t("common.previous")}
              onClick={prev}
            >
              <SkipBack />
            </Button>
            <Button
              size="icon"
              className="rounded-full"
              aria-label={playing || busy ? t("common.pause") : t("common.play")}
              onClick={toggle}
            >
              {busy ? (
                <Loader2 className="animate-spin" />
              ) : playing ? (
                <Pause />
              ) : (
                <Play />
              )}
            </Button>
            <Button className="bg-transparent text-inherit"
              variant="ghost"
              size="icon"
              aria-label={whole ? t("player.skip_forward") : t("player.next_ayah")}
              onClick={next}
              disabled={!whole && ayah >= track.total}
            >
              <SkipForward />
            </Button>
            <Button className="bg-transparent text-inherit" variant="ghost" size="icon" aria-label={t("player.close")} onClick={stop}>
              <X />
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <AudioSettings />
            <DownloadButton />
            <div className="ms-auto hidden w-32 items-center gap-2 sm:flex">
              <Volume2 className="size-4 shrink-0 text-muted-foreground" />
              <Slider
                aria-label={t("player.volume")}
                min={0}
                max={1}
                step={0.05}
                value={[volume]}
                onValueChange={([v]) => setVolume(v)}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
