"use client";

import { memo, useState } from "react";
import { Bookmark, BookText, Copy, Languages, Loader2, Pause, Play } from "lucide-react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { toArabicNumerals, TRANSLATIONS, getTranslation, isSurahReciter } from "../lib";
import { useSurahName, type TranslationMap } from "@/components/quran/hooks";
import { Label, Button, Popover, PopoverContent, PopoverTrigger } from "@/components/shared/shadcn-ui";
import { TafsirPanel } from "./tafsir-panel";
import type { Ayah, SurahDetail } from "../lib";
import { bookmarkKey, useBookmarksStore, usePlayerStore, type Track, useQuranSettingsStore } from "../store";

type Props = {
  surah: SurahDetail;
  track: Track;
  ayah: Ayah;
  /** Loaded translations of this surah (see useSurahTranslations). */
  translations: TranslationMap;
};

function AyahCardBase({ surah, track, ayah, translations }: Props) {
  const { t } = useTranslation();
  const names = useSurahName();
  const surahLabel = names.name(surah.number);
  const fontSize = useQuranSettingsStore((s) => s.arabicFontSize);
  const showTranslation = useQuranSettingsStore((s) => s.showTranslation);
  const showTransliteration = useQuranSettingsStore((s) => s.showTransliteration);
  const tafsirIds = useQuranSettingsStore((s) => s.tafsirs);
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const globalIds = useQuranSettingsStore((s) => s.translations);
  const override = useQuranSettingsStore(
    (s) => s.ayahTranslations[`${surah.number}:${ayah.numberInSurah}`],
  );
  const setAyahTranslations = useQuranSettingsStore((s) => s.setAyahTranslations);
  const ids = override ?? globalIds;
  const overrideKey = `${surah.number}:${ayah.numberInSurah}`;

  const toggleHere = (id: string) => {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    setAyahTranslations(overrideKey, next);
  };

  // Text of the first translation that has loaded (used for bookmarks/copy).
  const shown = ids
    .map((id) => ({ id, info: getTranslation(id), text: translations[id]?.data?.[ayah.numberInSurah] }))
    .filter((t) => t.info);
  const firstText = shown.find((t) => t.text)?.text ?? "";

  const bookmarked = useBookmarksStore((s) =>
    s.bookmarks.some((b) => b.key === bookmarkKey(surah.number, ayah.numberInSurah)),
  );
  const toggleBookmark = useBookmarksStore((s) => s.toggleBookmark);

  // "idle" unless *this* ayah is the one loaded in the global player.
  const playState = usePlayerStore((s) =>
    s.track?.surah === surah.number &&
    !isSurahReciter(s.reciterId) && // whole-surah audio has no current ayah
    s.ayah === ayah.numberInSurah
      ? s.status
      : "idle",
  );
  const isActive = playState !== "idle";
  const showPause = playState === "playing" || playState === "loading";

  const onPlay = () => {
    const { toggle, playAyah, track: current, reciterId } = usePlayerStore.getState();
    // Whole-surah reciter: any ayah starts/pauses the surah.
    if (isSurahReciter(reciterId) && current?.surah === surah.number) toggle();
    else if (isActive) toggle();
    else playAyah(track, ayah.numberInSurah);
  };

  const onBookmark = () => {
    const added = toggleBookmark({
      surah: surah.number,
      ayah: ayah.numberInSurah,
      surahName: surah.englishName,
      surahArabicName: surah.name,
      arabic: ayah.arabic,
      translation: firstText,
    });
    toast(`${added ? t("ayah.bookmark_added") : t("ayah.bookmark_removed")} — ${surahLabel} ${surah.number}:${ayah.numberInSurah}`);
  };

  const onCopy = async () => {
    const texts = shown
      .filter((t) => t.text)
      .map((t) => `${t.info!.short}: ${t.text}`)
      .join("\n\n");
    const body = `${ayah.arabic}${texts ? `\n\n${texts}` : ""}\n\n— ${surahLabel} ${surah.number}:${ayah.numberInSurah}`;
    try {
      await navigator.clipboard.writeText(body);
      toast.success(t("ayah.copied"));
    } catch {
      toast.error(t("ayah.copy_failed"));
    }
  };

  return (
    <article
      dir="rtl"
      id={`ayah-${ayah.numberInSurah}`}
      data-ayah={ayah.numberInSurah}
      className={cn(
        "scroll-mt-20 rounded-xl border bg-card p-4 text-card-foreground transition-colors sm:p-5",
        // a ring, not a background: the card keeps the visitor's card colors (and its readable text)
        isActive && "border-primary ring-1 ring-primary",
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
          {ayah.numberInSurah}
        </span>
        <div className="flex items-center gap-0.5">
          <Button className="size-8 bg-transparent text-inherit"
            variant="ghost"
            size="icon"
            aria-label={showPause ? t("common.pause") : t("common.play")}
            onClick={onPlay}
          >
            {playState === "loading" ? (
              <Loader2 className="animate-spin" />
            ) : showPause ? (
              <Pause />
            ) : (
              <Play />
            )}
          </Button>
          {tafsirIds.length > 0 && (
            <Button className="size-8 bg-transparent text-inherit"
              variant="ghost"
              size="icon"
              aria-label={tafsirOpen ? t("ayah.tafsir_hide") : t("ayah.tafsir_show")}
              aria-expanded={tafsirOpen}
              onClick={() => setTafsirOpen((o) => !o)}
            >
              <BookText className={cn(tafsirOpen && "text-primary")} />
            </Button>
          )}
          <Popover>
            <PopoverTrigger asChild>
              <Button className="size-8 bg-transparent text-inherit"
                variant="ghost"
                size="icon"
                aria-label={t("ayah.choose_translations")}
              >
                <Languages className={cn(override && "text-primary")} />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="z-1100 w-72 max-w-[calc(100vw-1.5rem)]">
              <p className="mb-2 text-sm font-medium">
                {t("ayah.translations_for", { n: ayah.numberInSurah })}
              </p>
              <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
                {TRANSLATIONS.map((tr) => (
                  <li key={tr.id}>
                    <Label className="flex cursor-pointer items-start gap-2 rounded-md p-1.5 font-normal hover:bg-accent">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 accent-(--primary)"
                        checked={ids.includes(tr.id)}
                        onChange={() => toggleHere(tr.id)}
                      />
                      <span className="flex flex-col">
                        <span className="text-sm">{tr.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {tr.translator}
                        </span>
                      </span>
                    </Label>
                  </li>
                ))}
              </ul>
              {override && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="bg-transparent text-inherit mt-2 w-full"
                  onClick={() => setAyahTranslations(overrideKey, null)}
                >
                  {t("ayah.use_defaults")}
                </Button>
              )}
            </PopoverContent>
          </Popover>
          <Button className="size-8 bg-transparent text-inherit" variant="ghost" size="icon" aria-label={t("ayah.copy")} onClick={onCopy}>
            <Copy />
          </Button>
          <Button className="size-8 bg-transparent text-inherit"
            variant="ghost"
            size="icon"
            aria-label={bookmarked ? t("ayah.remove_bookmark") : t("ayah.bookmark")}
            aria-pressed={bookmarked}
            onClick={onBookmark}
          >
            <Bookmark className={cn(bookmarked && "fill-primary text-primary")} />
          </Button>
        </div>
      </div>

      <p
        dir="rtl"
        lang="ar"
        className="font-quran text-start leading-[2.2] text-foreground"
        style={{ fontSize }}
      >
        {ayah.arabic}{" "}
        <span className="text-primary" aria-hidden>
          ﴿{toArabicNumerals(ayah.numberInSurah)}﴾
        </span>
      </p>

      {showTransliteration && ayah.transliteration && (
        <p dir="ltr" className="mt-3 text-start text-sm leading-relaxed text-primary/80 italic">
          {ayah.transliteration}
        </p>
      )}

      {showTranslation && shown.length > 0 && (
        <div className="mt-3 flex flex-col gap-3 border-t pt-3">
          {shown.map(({ id, info, text }) => {
            const state = translations[id];
            // Arabic, Persian, Urdu → rtl; every other language → ltr (text-start follows dir).
            const rtl = info!.rtl;
            return (
              <div key={id} dir={rtl ? "rtl" : "ltr"} className="text-start">
                {shown.length > 1 && (
                  <span className="mb-0.5 inline-block rounded bg-secondary px-1.5 py-px text-[10px] font-semibold tracking-wide text-secondary-foreground">
                    {info!.short}
                  </span>
                )}
                {text ? (
                  <p
                    lang={info!.id.split(".")[0]}
                    className={cn(
                      "text-[15px] leading-relaxed text-muted-foreground",
                      rtl && "text-base leading-loose",
                    )}
                  >
                    {text}
                  </p>
                ) : state?.error ? (
                  <p className="text-xs text-destructive">
                    {t("ayah.load_failed", { name: info!.label })}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground/70">{t("common.loading")}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
      {tafsirOpen && tafsirIds.length > 0 && (
        <TafsirPanel surah={surah.number} ayah={ayah.numberInSurah} ids={tafsirIds} />
      )}
    </article>
  );
}

export const AyahCard = memo(AyahCardBase);
