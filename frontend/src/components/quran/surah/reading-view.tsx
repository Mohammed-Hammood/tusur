"use client";

import { memo } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { toArabicNumerals, isSurahReciter } from "../lib";
import type { SurahDetail } from "../lib";
import { usePlayerStore, type Track, useQuranSettingsStore } from "../store";

/**
 * Reading mode: the surah as one continuous block of Arabic text with the
 * ayah markers inline (like a printed mushaf). Tap an ayah to recite it.
 */
function ReadingViewBase({ surah, track }: { surah: SurahDetail; track: Track }) {
  const { t } = useTranslation();
  const fontSize = useQuranSettingsStore((s) => s.arabicFontSize);
  const playing = usePlayerStore((s) =>
    s.track?.surah === surah.number && !isSurahReciter(s.reciterId) ? s.ayah : null,
  );
  const status = usePlayerStore((s) =>
    s.track?.surah === surah.number ? s.status : "idle",
  );

  const onTap = (n: number) => {
    const { track: t, ayah, toggle, playAyah, reciterId } = usePlayerStore.getState();
    if (t?.surah === surah.number && (isSurahReciter(reciterId) || ayah === n)) toggle();
    else playAyah(track, n);
  };

  return (
    <div className="rounded-xl border bg-card p-4 text-card-foreground sm:p-8">
      <p
        dir="rtl"
        lang="ar"
        className="font-quran text-start leading-[2.4] text-foreground"
        style={{ fontSize }}
      >
        {surah.ayahs.map((a) => {
          const active = playing === a.numberInSurah;
          return (
            <span
              key={a.numberInSurah}
              id={`ayah-${a.numberInSurah}`}
              data-ayah={a.numberInSurah}
              role="button"
              tabIndex={0}
              aria-label={t("ayah.label", { n: a.numberInSurah })}
              aria-pressed={active && status === "playing"}
              onClick={() => onTap(a.numberInSurah)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onTap(a.numberInSurah);
                }
              }}
              className={cn(
                "scroll-mt-24 cursor-pointer rounded-md px-0.5 transition-colors hover:bg-accent/60 focus-visible:bg-accent/60 focus-visible:outline-hidden",
                active && "bg-accent",
              )}
            >
              {a.arabic}{" "}
              <span className="text-primary">
                ﴿{toArabicNumerals(a.numberInSurah)}﴾
              </span>{" "}
            </span>
          );
        })}
      </p>
    </div>
  );
}

export const ReadingView = memo(ReadingViewBase);
