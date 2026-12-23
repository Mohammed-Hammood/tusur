"use client";

import { BookOpen, Languages, Minus, Plus, Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSavedData } from "@/components/shared/hooks";
import {
    Label,
    Separator,
    Button,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    Slider,
    Switch,
} from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { TRANSLATIONS, QURAN_FONTS, QURAN_FONT_CLASS, type QuranFontId, TAFSIRS, tafsirNameKey } from "../lib";
import { FontFamilySelect, type FontOptionT } from "@/components/shared/font-family-select";

/** The Quran fonts for the shared font picker: each sample uses its stack (`font-quran` + the font's variable). */
const QURAN_FONT_OPTIONS: FontOptionT[] = QURAN_FONTS.map((f) => ({
  value: f.id,
  label: f.label,
  className: cn("font-quran", QURAN_FONT_CLASS[f.id]),
}));
import { ARABIC_FONT_SIZE_MAX, ARABIC_FONT_SIZE_MIN, COLUMN_MIN_PX, useQuranSettingsStore, QURAN_WIDTH_MAX, QURAN_WIDTH_MIN, QURAN_WIDTH_STEP } from "../store";

export function SettingsSheet() {
  const { t } = useTranslation();
  const hydrated = useSavedData(useQuranSettingsStore);
  const s = useQuranSettingsStore();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="bg-transparent text-inherit" variant="ghost" size="icon" aria-label={t("common.settings")}>
          <Settings className="size-4" />
        </Button>
      </SheetTrigger>
      <SheetContent className="z-1000 overflow-y-auto" overlayClassName="z-1000">
        <SheetHeader>
          <SheetTitle>{t("settings.title")}</SheetTitle>
          <SheetDescription>
            {t("settings.description")}
          </SheetDescription>
        </SheetHeader>

        {hydrated && (
          <div className="flex flex-col gap-6 px-4 pb-6">
            <div className="flex flex-col gap-2">
              <Label>{t("settings.view")}</Label>
              <div
                role="radiogroup"
                aria-label={t("settings.view")}
                className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
              >
                {(
                  [
                    ["translation", t("settings.view_translation_mode"), Languages],
                    ["reading", t("settings.view_reading_mode"), BookOpen],
                  ] as const
                ).map(([value, label, Icon]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={s.viewMode === value}
                    onClick={() => s.setViewMode(value)}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-md bg-transparent px-2 py-2 text-xs font-medium transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      s.viewMode === value
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {s.viewMode === "reading"
                  ? t("settings.view_hint_reading")
                  : t("settings.view_hint_translation")}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label>{t("settings.width")}</Label>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {s.contentWidth}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("settings.decrease")}
                  disabled={s.contentWidth <= QURAN_WIDTH_MIN}
                  onClick={() => s.setContentWidth(s.contentWidth - QURAN_WIDTH_STEP)}
                >
                  <Minus />
                </Button>
                <Slider
                  aria-label={t("settings.width")}
                  min={QURAN_WIDTH_MIN}
                  max={QURAN_WIDTH_MAX}
                  step={QURAN_WIDTH_STEP}
                  value={[s.contentWidth]}
                  onValueChange={([v]) => s.setContentWidth(v)}
                />
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("settings.increase")}
                  disabled={s.contentWidth >= QURAN_WIDTH_MAX}
                  onClick={() => s.setContentWidth(s.contentWidth + QURAN_WIDTH_STEP)}
                >
                  <Plus />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("settings.width_hint", { min: COLUMN_MIN_PX })}
              </p>
            </div>

            <Separator />

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">
                {t("settings.translations")}
              </legend>
              <p className="text-xs text-muted-foreground">
                {t("settings.translations_hint")}
              </p>
              <ul className="flex flex-col gap-0.5">
                {TRANSLATIONS.map((tr) => (
                  <li key={tr.id}>
                    <Label className="flex cursor-pointer items-start gap-2.5 rounded-md p-1.5 font-normal hover:bg-accent">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 accent-(--primary)"
                        checked={s.translations.includes(tr.id)}
                        onChange={() => s.toggleTranslation(tr.id)}
                      />
                      <span className="flex flex-col">
                        <span className="text-sm">{tr.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {tr.translator}
                          {tr.source.type === "api" && ` · ${t("settings.needs_internet")}`}
                        </span>
                      </span>
                    </Label>
                  </li>
                ))}
              </ul>
            </fieldset>

            <Separator />

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">
                {t("settings.tafsir")}
              </legend>
              <p className="text-xs text-muted-foreground">
                {t("settings.tafsir_hint")}
              </p>
              <ul className="flex flex-col gap-0.5">
                {TAFSIRS.map((tf) => (
                  <li key={tf.id}>
                    <Label className="flex cursor-pointer items-start gap-2.5 rounded-md p-1.5 font-normal hover:bg-accent">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 accent-(--primary)"
                        checked={s.tafsirs.includes(tf.id)}
                        onChange={() => s.toggleTafsir(tf.id)}
                      />
                      <span className="text-sm">{t(tafsirNameKey(tf.id))}</span>
                    </Label>
                  </li>
                ))}
              </ul>
            </fieldset>

            <Separator />

            <div className="flex flex-col gap-2">
              <Label htmlFor="quran-font">{t("settings.font")}</Label>
              <FontFamilySelect
                id="quran-font"
                value={s.quranFont}
                onChange={(v) => s.setQuranFont(v as QuranFontId)}
                fonts={QURAN_FONT_OPTIONS}
                sample="بِسۡمِ ٱللَّهِ"
                sampleDir="rtl"
                sampleLang="ar"
                sampleClassName="text-lg"
                // the list opens above the sheet
                contentClassName="z-1100"
              />
              {s.quranFont === "uthmanic-hafs" && (
                <p className="text-xs text-muted-foreground">
                  {t("settings.font_hint_hafs")}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label>{t("settings.text_size")}</Label>
                <span className="text-sm text-muted-foreground">
                  {s.arabicFontSize}px
                </span>
              </div>
              <Slider
                min={ARABIC_FONT_SIZE_MIN}
                max={ARABIC_FONT_SIZE_MAX}
                step={2}
                value={[s.arabicFontSize]}
                onValueChange={([v]) => s.setArabicFontSize(v)}
              />
              <p
                dir="rtl"
                lang="ar"
                className="font-quran rounded-lg bg-muted p-3 text-center leading-loose"
                style={{ fontSize: s.arabicFontSize }}
              >
                ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ
              </p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="show-translation">{t("settings.show_translation")}</Label>
              <Switch
                id="show-translation"
                checked={s.showTranslation}
                onCheckedChange={s.setShowTranslation}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="show-translit">{t("settings.show_transliteration")}</Label>
              <Switch
                id="show-translit"
                checked={s.showTransliteration}
                onCheckedChange={s.setShowTransliteration}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="autoplay">{t("settings.autoplay")}</Label>
              <Switch
                id="autoplay"
                checked={s.autoPlayNext}
                onCheckedChange={s.setAutoPlayNext}
              />
            </div>

            <Button variant="outline" onClick={s.reset}>
              {t("settings.reset")}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
