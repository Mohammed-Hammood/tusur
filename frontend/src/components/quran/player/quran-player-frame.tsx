"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSavedData } from "@/components/shared/hooks";
import { PortalContainerProvider } from "@/components/shared/shadcn-ui";
import { GlobalPlayer } from "./global-player";
import { cn } from "@/shared/lib";
import { registerQuranI18n, DEFAULT_QURAN_FONT, QURAN_FONT_CLASS } from "../lib";
import { QURAN_THEME_CLASS } from "../constants";
import { QURAN_WIDTH_DEFAULT, useQuranSettingsStore } from "../store";


/** Themed (`QURAN_THEME_CLASS`) frame for the player; `contents` keeps it out of the page layout. */
export function QuranPlayerFrame() {
  const { i18n } = useTranslation();
  registerQuranI18n(i18n);
  const hydrated = useSavedData(useQuranSettingsStore);
  const width = useQuranSettingsStore((s) => s.contentWidth);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);

  return (
    <PortalContainerProvider value={root}>
      <div
        ref={setRoot}
        dir={i18n.dir(i18n.language)}
        style={
          { "--content-pct": `${hydrated ? width : QURAN_WIDTH_DEFAULT}%` } as React.CSSProperties
        }
        className={cn(QURAN_THEME_CLASS, QURAN_FONT_CLASS[DEFAULT_QURAN_FONT], "contents")}
      >
        <GlobalPlayer />
      </div>
    </PortalContainerProvider>
  );
}
