"use client";

import { Mic } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { reciterName, RECITERS, type ReciterKind } from "../lib";
import { usePlayerStore } from "../store";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui";

const GROUPS: ReciterKind[] = ["ayah", "surah", "translation"];

/** Reciter picker. Shared by the reader header and the global player bar. */
export function ReciterSelect({
  className,
  side = "bottom",
}: {
  className?: string;
  side?: "top" | "bottom";
}) {
  const { t } = useTranslation();
  const reciterId = usePlayerStore((s) => s.reciterId);
  const setReciter = usePlayerStore((s) => s.setReciter);

  return (
    <Select value={reciterId} onValueChange={setReciter}>
      <SelectTrigger
        aria-label={t("audio.reciter")}
        className={cn("h-8 gap-2 text-xs", className)}
      >
        <Mic className="size-3.5 shrink-0 text-muted-foreground" />
        <SelectValue placeholder={t("audio.reciter")} />
      </SelectTrigger>
      <SelectContent side={side} className="z-1100 max-h-72">
        {GROUPS.map((kind) => (
          <SelectGroup key={kind}>
            <SelectLabel>{t(`reciters.group_${kind}`)}</SelectLabel>
            {RECITERS.filter((r) => r.kind === kind).map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {reciterName(r.id)}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
