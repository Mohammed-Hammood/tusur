"use client";

import { AppRoutes } from "@/shared/routes";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSurahName } from "@/components/quran/hooks";
import { useSavedData } from "@/components/shared/hooks";
import { Card } from "@/components/shared/shadcn-ui";
import { QuranLink as Link } from "../shared";
import { useBookmarksStore } from "../store";

export function ContinueReading() {
  const { t } = useTranslation();
  const names = useSurahName();
  const hydrated = useSavedData(useBookmarksStore);
  const lastRead = useBookmarksStore((s) => s.lastRead);
  if (!hydrated || !lastRead) return null;

  return (
    <Link href={AppRoutes.quran_surah({ surah: lastRead.surah, ayah: lastRead.ayah })}>
      <Card className="flex items-center justify-between gap-3 bg-primary px-5 py-4 text-primary-foreground transition-opacity hover:opacity-90">
        <div>
          <p className="text-xs opacity-80">{t("continue.label")}</p>
          <p className="font-semibold">
            {names.name(lastRead.surah)} · {t("common.ayah")} {lastRead.ayah}
          </p>
        </div>
        <ArrowRight className="size-5 rtl:rotate-180" />
      </Card>
    </Link>
  );
}
