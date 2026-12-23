"use client";

import { useQuranSettingsStore, useBookmarksStore } from "../store";
import { AppRoutes } from "@/shared/routes";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { useSurahName } from "@/components/quran/hooks";
import { useSavedData } from "@/components/shared/hooks";
import { Badge, Button, Card, Skeleton } from "@/components/shared/shadcn-ui";
import { QuranLink as Link } from "../shared";

/** Arabic-script text (Arabic, Persian, Urdu) is right-to-left. */
const RTL_SCRIPT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

export function BookmarksView() {
  const { t } = useTranslation();
  const names = useSurahName();
  const hydrated = useSavedData(useBookmarksStore, useQuranSettingsStore);
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const remove = useBookmarksStore((s) => s.removeBookmark);
  const clear = useBookmarksStore((s) => s.clearBookmarks);
  const arabicFontSize = useQuranSettingsStore((s) => s.arabicFontSize);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">{t("bookmarks.title")}</h1>
        {hydrated && bookmarks.length > 0 && (
          <Button className="bg-transparent text-inherit"
            variant="ghost"
            size="sm"
            onClick={() => {
              clear();
              toast(t("bookmarks.cleared"));
            }}
          >
            {t("bookmarks.clear_all")}
          </Button>
        )}
      </div>

      {!hydrated && <Skeleton className="h-32 rounded-xl" />}

      {hydrated && bookmarks.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <Bookmark className="size-8" />
          <p className="text-sm">
            {t("bookmarks.empty")}
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href={AppRoutes.quran}>{t("bookmarks.browse")}</Link>
          </Button>
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {hydrated &&
          bookmarks.map((b) => (
            <li key={b.key}>
              <Card className="flex flex-col gap-3 px-4 py-4">
                <div className="flex items-center justify-between">
                  <Link href={AppRoutes.quran_surah({ surah: b.surah, ayah: b.ayah })}>
                    <Badge variant="secondary" className="hover:bg-accent">
                      {names.name(b.surah)} {b.surah}:{b.ayah}
                    </Badge>
                  </Link>
                  <Button className="size-8 bg-transparent text-inherit"
                    variant="ghost"
                    size="icon"
                    aria-label={t("ayah.remove_bookmark")}
                    onClick={() => remove(b.key)}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <p dir="rtl" lang="ar" className="font-quran text-start leading-loose" style={{ fontSize: arabicFontSize }}>
                  {b.arabic}
                </p>
                {b.translation && (
                  <p
                    dir={RTL_SCRIPT.test(b.translation) ? "rtl" : "ltr"}
                    className="text-sm leading-relaxed text-start text-muted-foreground"
                  >
                    {b.translation}
                  </p>
                )}
              </Card>
            </li>
          ))}
      </ul>
    </div>
  );
}
