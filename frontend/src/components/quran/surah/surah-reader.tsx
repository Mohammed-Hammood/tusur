"use client";

import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";
import { baseLanguageFor, showsBismillah, TOTAL_SURAHS } from "../lib";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { BookOpen, ChevronLeft, ChevronRight, Languages, Pause, Play } from "lucide-react";
import { useSurahName, useSurahDetail, useSurahTranslations } from "@/components/quran/hooks"
import { useSavedData } from "@/components/shared/hooks"
import { Badge, Button, Skeleton } from "@/components/shared/shadcn-ui";
import { ReciterSelect } from "../player";
import { ErrorState, QuranLink as Link } from "../shared";
import { AyahCard } from "./ayah-card";
import { ReadingView } from "./reading-view";
import { useBookmarksStore, usePlayerStore, type Track, useQuranSettingsStore } from "../store";

export function SurahReader({ surah }: { surah: number }) {
  const { t } = useTranslation();
  const names = useSurahName();
  const hydrated = useSavedData(useQuranSettingsStore, useBookmarksStore, usePlayerStore);
  const globalIds = useQuranSettingsStore((s) => s.translations);
  const overrides = useQuranSettingsStore((s) => s.ayahTranslations);
  const viewMode = useQuranSettingsStore((s) => s.viewMode);
  const arabicFontSize = useQuranSettingsStore((s) => s.arabicFontSize);
  const setViewMode = useQuranSettingsStore((s) => s.setViewMode);
  const language = baseLanguageFor(globalIds);
  const setLastRead = useBookmarksStore((s) => s.setLastRead);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useSurahDetail(surah, language);

  // Every translation any ayah of this surah needs (global + per-ayah picks).
  const neededIds = useMemo(() => {
    if (viewMode === "reading") return [];
    const set = new Set(globalIds);
    const prefix = `${surah}:`;
    for (const [k, v] of Object.entries(overrides)) {
      if (k.startsWith(prefix)) v.forEach((id) => set.add(id));
    }
    return Array.from(set).sort();
  }, [globalIds, overrides, surah, viewMode]);
  const translations = useSurahTranslations(surah, neededIds);

  // Playback state for *this* surah (the player itself is global).
  const playingAyah = usePlayerStore((s) =>
    s.track?.surah === surah ? s.ayah : null,
  );
  const status = usePlayerStore((s) =>
    s.track?.surah === surah ? s.status : "idle",
  );

  // Remember reading position via IntersectionObserver.
  useEffect(() => {
    if (!data) return;
    const els = document.querySelectorAll<HTMLElement>("[data-ayah]");
    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!top) return;
        const ayah = Number((top.target as HTMLElement).dataset.ayah);
        setLastRead({ surah, ayah, surahName: data.englishName });
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [data, surah, setLastRead, viewMode]);

  // Jump to #ayah-N after the content has rendered.
  useEffect(() => {
    if (!data || !window.location.hash) return;
    document
      .getElementById(window.location.hash.slice(1))
      ?.scrollIntoView({ block: "center" });
  }, [data]);

  // Follow playback: scroll the ayah being recited into view when it changes
  // (not on first mount, so opening a page doesn't jump around).
  const lastFollowed = useRef(playingAyah);
  useEffect(() => {
    if (playingAyah === null || playingAyah === lastFollowed.current) return;
    lastFollowed.current = playingAyah;
    document
      .getElementById(`ayah-${playingAyah}`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [playingAyah]);

  if (isLoading || !hydrated) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 rounded-xl" />
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={error?.message ?? t("common.error")}
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    );
  }

  const track: Track = {
    surah: data.number,
    surahName: data.englishName,
    surahArabicName: data.name,
    total: data.numberOfAyahs,
  };
  const surahActive = playingAyah !== null;
  const surahPlaying = status === "playing" || status === "loading";

  const onPlaySurah = () => {
    const { playAyah, toggle } = usePlayerStore.getState();
    if (surahActive) toggle();
    else playAyah(track, 1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-2 rounded-xl border bg-card px-4 py-6 text-center text-card-foreground">
        <h1
          className={cn(
            "font-semibold text-primary",
            ["ar", "fa"].includes(names.lang) ? "text-4xl" : "text-2xl",
          )}
        >
          {t("common.surah_title", { name: names.name(data.number) })}
        </h1>
        {names.meaning(data.number) && (
          <p className="text-sm text-muted-foreground">
            {names.meaning(data.number)}
          </p>
        )}
        <div className="flex gap-1.5">
          <Badge variant="outline">
            {data.revelationType === "Meccan" ? t("list.meccan") : t("list.medinan")}
          </Badge>
          <Badge variant="secondary">
            {t("common.ayah_count", { count: data.numberOfAyahs })}
          </Badge>
        </div>

        <div className="mt-2 flex w-full max-w-sm flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-center">
          <Button onClick={onPlaySurah}>
            {surahPlaying ? <Pause /> : <Play />}
            {surahActive
              ? surahPlaying
                ? t("common.pause")
                : t("common.resume")
              : t("reader.play_surah")}
          </Button>
          <ReciterSelect className="sm:w-52" />
        </div>

        <div
          role="radiogroup"
          aria-label={t("reader.view")}
          className="mt-1 grid grid-cols-2 gap-1 rounded-lg border p-1 text-xs"
        >
          {(
            [
              ["translation", t("reader.view_translation"), Languages],
              ["reading", t("reader.view_reading"), BookOpen],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={viewMode === value}
              onClick={() => setViewMode(value)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-md bg-transparent px-3 py-1.5 font-medium transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                // inside the visitor's card: the chosen one is filled, the other one follows the card's text color
                viewMode === value
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-inherit opacity-70 hover:opacity-100",
              )}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          ))}
        </div>

        {showsBismillah(data.number) && (
          <p
            dir="rtl"
            lang="ar"
            className="font-quran mt-3 leading-loose"
            style={{ fontSize: arabicFontSize }}
          >
            بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
          </p>
        )}
      </div>

      {viewMode === "reading" ? (
        <ReadingView surah={data} track={track} />
      ) : (
        <ol className="flex flex-col gap-3">
          {data.ayahs.map((a) => (
            <li key={a.numberInSurah}>
              <AyahCard
                surah={data}
                track={track}
                ayah={a}
                translations={translations}
              />
            </li>
          ))}
        </ol>
      )}

      <nav className="flex items-center justify-between pt-2" aria-label={t("reader.nav")}>
        {surah > 1 ? (
          <Button asChild variant="outline">
            <Link href={AppRoutes.quran_surah({ surah: surah - 1 })}>
              <ChevronLeft className="rtl:rotate-180" /> {t("common.previous")}
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {surah < TOTAL_SURAHS ? (
          <Button asChild variant="outline">
            <Link href={AppRoutes.quran_surah({ surah: surah + 1 })}>
              {t("common.next")} <ChevronRight className="rtl:rotate-180" />
            </Link>
          </Button>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
