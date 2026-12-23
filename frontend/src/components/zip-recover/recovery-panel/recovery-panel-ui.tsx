"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { RiCheckboxCircleFill, RiCheckLine, RiDownload2Line, RiFileCopyLine, RiLockUnlockLine, RiStopLine } from "react-icons/ri";
import { Alert, AlertDescription, Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import type { Download } from "../hooks";
import type { ProgressMsg, RecoveryResult, ZipEntry } from "../types";

type Props = {
    entry?: ZipEntry;
    running: boolean;
    progress: ProgressMsg;
    result: RecoveryResult | null;
    download: Download | null;
    canStart: boolean;
    onStart: () => void;
    onStop: () => void;
};

function fmt(n: number): string {
    if (n < 1000) return String(Math.floor(n));
    if (n < 1e6) return (n / 1e3).toFixed(1) + "K";
    if (n < 1e9) return (n / 1e6).toFixed(1) + "M";
    return (n / 1e9).toFixed(1) + "B";
}

/** Run controls, live progress, and the recovery result / download. */
export function RecoveryPanel({ entry, running, progress, result, download, canStart, onStart, onStop }: Props) {
    const { t } = useTranslation("zip-recover");
    const [copied, setCopied] = useState(false);

    // Reset the "copied" state after a short while.
    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(timer);
    }, [copied]);

    if (!entry) return null;

    const copyPassword = async (password: string) => {
        try {
            await navigator.clipboard.writeText(password);
            setCopied(true);
        } catch {
            /* clipboard unavailable (e.g. insecure context) — the password stays selectable */
        }
    };

    const { tried, total, rate, last } = progress;
    const pct = total && total > 0 ? Math.min(100, (tried / total) * 100) : 0;
    const showProgress = running || tried > 0 || result;

    return (
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground">
            {entry.encryption === "aes" && (
                <Alert>
                    <AlertDescription>{t("aes_warning")}</AlertDescription>
                </Alert>
            )}

            <div className="flex flex-wrap gap-2">
                {!running ? (
                    <Button type="button" onClick={onStart} disabled={!canStart} className="gap-2">
                        <RiLockUnlockLine aria-hidden /> {t("start")}
                    </Button>
                ) : (
                    <Button type="button" variant="destructive" onClick={onStop} className="gap-2">
                        <RiStopLine aria-hidden /> {t("stop")}
                    </Button>
                )}
            </div>

            {showProgress && (
                <div className="flex flex-col gap-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-[width] duration-200"
                            style={{ width: `${pct}%` }}
                        />
                    </div>

                    <dl className="grid grid-cols-3 gap-2">
                        <Stat k={t("stat_tried")} v={`${fmt(tried)}${total ? ` / ${fmt(total)}` : ""}`} />
                        <Stat k={t("stat_rate")} v={`${fmt(rate)}/s`} />
                        <Stat k={t("stat_last")} v={last || "—"} mono />
                    </dl>

                    {result?.ok && (
                        <div className="flex flex-col gap-3 rounded-lg border border-green-500/40 bg-green-500/10 p-4">
                            <span className="flex items-center gap-1.5 text-sm font-medium text-green-700 dark:text-green-400">
                                <RiCheckboxCircleFill aria-hidden /> {t("found")}
                            </span>
                            <span className="select-all break-all font-mono text-xl" dir="ltr">
                                {result.password}
                            </span>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className={cn("w-fit gap-2", copied && "text-green-600")}
                                    onClick={() => copyPassword(result.password)}
                                >
                                    {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                                    {t(copied ? "copied" : "copy")}
                                </Button>
                                {download && (
                                    <Button asChild variant="outline" size="sm" className="w-fit gap-2">
                                        <a href={download.url} download={download.name}>
                                            <RiDownload2Line aria-hidden />
                                            {t("download", { name: download.name })}
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}

                    {result && !result.ok && (
                        <Alert variant="destructive">
                            <AlertDescription>
                                {t(result.reason === "error" ? "recovery_error" : "not_found")}
                            </AlertDescription>
                        </Alert>
                    )}
                </div>
            )}
        </div>
    );
}

function Stat({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
    return (
        <div className="flex flex-col gap-1 rounded-lg border border-border bg-background p-3">
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className={cn("truncate text-base font-semibold tabular-nums", mono && "font-mono text-sm")} dir="ltr">
                {v}
            </dd>
        </div>
    );
}
