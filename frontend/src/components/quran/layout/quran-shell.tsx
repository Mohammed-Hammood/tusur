"use client";

import { Suspense, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { registerQuranI18n, DEFAULT_QURAN_FONT, QURAN_FONT_CLASS } from "../lib";
import { QURAN_THEME_CLASS, QURAN_CONTENT_COL_CLASS } from "../constants";
import { useSavedData } from "@/components/shared/hooks";
import { PortalContainerProvider } from "@/components/shared/shadcn-ui";
import { SettingsSheet } from "../settings";
import { QuranNav } from "./quran-nav";
import { QURAN_WIDTH_DEFAULT, useBookmarksStore, usePlayerStore, useQuranSettingsStore } from "../store";


/**
 * Frame of the Quran mini-app. It lives inside the main app's header/sidebar/
 * footer: it only adds the in-app navigation, the scoped theme (`QURAN_THEME_CLASS`)
 * and the portal target for popups. (The audio player lives in the root layout.)
 */
export function QuranShell({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation();
  registerQuranI18n(i18n);

  const hydrated = useSavedData(useQuranSettingsStore, useBookmarksStore, usePlayerStore);
  const width = useQuranSettingsStore((s) => s.contentWidth);
  const font = useQuranSettingsStore((s) => s.quranFont);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);

  return (
    <PortalContainerProvider value={root}>
      <div
        ref={setRoot}
        dir={i18n.dir(i18n.language)}
        style={
          { "--content-pct": `${hydrated ? width : QURAN_WIDTH_DEFAULT}%` } as React.CSSProperties
        }
        className={cn(
          QURAN_THEME_CLASS,
          QURAN_FONT_CLASS[hydrated ? font : DEFAULT_QURAN_FONT],
          // no background here: the page shows the global body background (Settings), not the Quran theme's own
          "flex min-h-[calc(100vh-50px)] flex-col text-foreground",
        )}
      >
        {/* the top bar is a themed card like the rest of the page: its links and icons follow the card's text color */}
        <div className={cn(QURAN_CONTENT_COL_CLASS, "px-4 pt-4")}>
          <div className="flex h-14 items-center gap-2 rounded-xl border bg-card px-3 text-card-foreground">
            <Suspense fallback={<div className="flex-1" />}>
              <QuranNav />
            </Suspense>
            <div className="ms-auto flex items-center gap-1">
              <SettingsSheet />
            </div>
          </div>
        </div>
        <div className={cn(QURAN_CONTENT_COL_CLASS, "flex-1 px-4 py-6 sm:py-8")}>{children}</div>
      </div>
    </PortalContainerProvider>
  );
}