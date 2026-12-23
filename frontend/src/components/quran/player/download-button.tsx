"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { downloadAyahs, isSurahReciter, reciterName } from "../lib";
import { usePlayerStore } from "../store";
import { useSurahName } from "@/components/quran/hooks";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@/components/shared/shadcn-ui";

/** Download the current ayah, the selected range (if any), or the whole surah. */
export function DownloadButton() {
  const { t } = useTranslation();
  const names = useSurahName();
  const track = usePlayerStore((s) => s.track);
  const ayah = usePlayerStore((s) => s.ayah);
  const reciterId = usePlayerStore((s) => s.reciterId);
  const repeatMode = usePlayerStore((s) => s.repeatMode);
  const rangeFrom = usePlayerStore((s) => s.rangeFrom);
  const rangeTo = usePlayerStore((s) => s.rangeTo);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  if (!track) return null;

  const from = Math.min(rangeFrom, rangeTo);
  const to = Math.max(rangeFrom, rangeTo);
  const wholeOnly = isSurahReciter(reciterId);
  const hasRange = !wholeOnly && repeatMode === "range" && to > from;

  const run = async (f: number, t: number, whole = false) => {
    setOpen(false);
    setBusy(true);
    await downloadAyahs({
      reciterId,
      surah: track.surah,
      surahName: names.name(track.surah),
      from: f,
      to: t,
      whole,
    });
    setBusy(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="bg-transparent text-inherit h-8 gap-1.5 px-2.5 text-xs"
          aria-label={t("download.aria")}
          disabled={busy}
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          <span className="hidden sm:inline">{t("download.button")}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="z-1100 flex w-72 max-w-[calc(100vw-1.5rem)] flex-col gap-2">
        <p className="text-xs text-muted-foreground">
          {t("download.mp3", { reciter: reciterName(reciterId) })}
        </p>
        {!wholeOnly && (
          <Button
            variant="outline"
            className="justify-start"
            onClick={() => run(ayah, ayah)}
          >
            {t("download.this_ayah", { surah: track.surah, ayah })}
          </Button>
        )}
        {hasRange && (
          <Button
            variant="outline"
            className="justify-start"
            onClick={() => run(from, to)}
          >
            {t("download.range", { from, to })}
          </Button>
        )}
        <Button
          variant="outline"
          className="justify-start"
          onClick={() => run(1, track.total, true)}
        >
          {t("download.whole", { count: track.total })}
        </Button>
        {!wholeOnly && track.total > 40 && (
          <p className="text-xs text-muted-foreground">
            {t("download.long")}
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
