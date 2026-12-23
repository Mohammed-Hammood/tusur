"use client";

import { useTranslation } from "react-i18next";
import { RiCameraLine, RiQrCodeLine } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import { formatTimeOfDay } from "@/shared/lib";
import { useQrStudioStore } from "../store/qr-studio-store";

/** "Recent": the codes created or scanned on this visit. A click opens one in "Create". Shown inside a collapsible side card. */
export function QrHistory() {
    const { t, i18n } = useTranslation("qr-studio");
    const history = useQrStudioStore((s) => s.history);
    const openInCreate = useQrStudioStore((s) => s.openInCreate);
    const clearHistory = useQrStudioStore((s) => s.clearHistory);

    if (history.length === 0) return <p className="text-sm text-muted-foreground">{t("history_empty")}</p>;

    return (
        <>
            <ul className="flex flex-col gap-1 text-sm">
                {history.map((item) => {
                    const Icon = item.source === "scanned" ? RiCameraLine : RiQrCodeLine;
                    return (
                        <li key={item.id}>
                            <button
                                type="button"
                                title={t("history_open")}
                                onClick={() => openInCreate(item.text)}
                                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start hover:bg-highlight/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Icon aria-label={t(`history_${item.source}`)} className="size-4 shrink-0 text-highlight" />
                                <span className="min-w-0 flex-1">
                                    <span className="block text-xs text-muted-foreground">{t(`kind_${item.kind}`)}</span>
                                    <span dir="auto" className="block truncate">{item.kind === "wifi" ? t("history_wifi") : item.text}</span>
                                </span>
                                <span className="shrink-0 text-xs text-muted-foreground">{formatTimeOfDay(item.at, i18n.language)}</span>
                            </button>
                        </li>
                    );
                })}
            </ul>
            <Button type="button" variant="outline" size="sm" className="self-start" onClick={clearHistory}>
                {t("clear_history")}
            </Button>
        </>
    );
}
