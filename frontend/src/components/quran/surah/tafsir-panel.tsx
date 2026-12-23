"use client";

import { useTranslation } from "react-i18next";
import { useAyahTafsirs } from "@/components/quran/hooks";
import { cn } from "@/shared/lib";
import { getTafsir, tafsirNameKey } from "../lib";

/** Tafsir text for one ayah. Only mounted when the user opens it, so nothing is loaded before. */
export function TafsirPanel({
  surah,
  ayah,
  ids,
}: {
  surah: number;
  ayah: number;
  ids: string[];
}) {
  const { t } = useTranslation();
  const tafsirs = useAyahTafsirs(surah, ayah, ids);

  return (
    <div className="mt-3 flex flex-col gap-3 border-t pt-3">
      {ids.map((id) => {
        const info = getTafsir(id);
        if (!info) return null;
        const state = tafsirs[id];
        const text = state?.data;
        return (
          <section key={id} dir={info.rtl ? "rtl" : "ltr"} lang={info.lang}>
            <h3 className="mb-1 text-xs font-semibold text-primary">
              {t(tafsirNameKey(id))}
            </h3>
            {text ? (
              <p
                className={cn(
                  "max-h-96 overflow-y-auto text-[15px] leading-relaxed whitespace-pre-line text-muted-foreground",
                  "text-start",
                  info.rtl && "text-base leading-loose",
                )}
              >
                {text}
              </p>
            ) : state?.error ? (
              <p className="text-xs text-destructive">
                {t("tafsir.failed", { name: t(tafsirNameKey(id)) })}
              </p>
            ) : state?.loading ? (
              <p className="text-xs text-muted-foreground/70">{t("common.loading")}</p>
            ) : (
              <p className="text-xs text-muted-foreground/70">{t("tafsir.empty")}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
