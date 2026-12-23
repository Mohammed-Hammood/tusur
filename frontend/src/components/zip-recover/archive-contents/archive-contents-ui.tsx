"use client";

import { useTranslation } from "react-i18next";
import { RiFile3Line, RiFolder3Line, RiLockLine } from "react-icons/ri";
import { Badge } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import type { ZipEntry } from "../types";

type Props = {
    entries: ZipEntry[];
    /** Index (within the encrypted entries) of the entry targeted for recovery. */
    selected: number;
    /** Select an encrypted entry as the recovery target, by its encrypted-index. */
    onSelect: (index: number) => void;
};

function formatBytes(n: number): string {
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
    return `${(n / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function encryptionLabel(e: ZipEntry): string {
    if (e.encryption === "aes") {
        const bits = e.aesStrength === 1 ? 128 : e.aesStrength === 2 ? 192 : 256;
        return `AES-${bits}`;
    }
    return "ZipCrypto";
}

const isDirectory = (e: ZipEntry): boolean => e.name.endsWith("/");

/**
 * Listing of every entry in the loaded archive (files and folders). Encrypted
 * entries are selectable: clicking one makes it the recovery target.
 */
export function ArchiveContents({ entries, selected, onSelect }: Props) {
    const { t } = useTranslation("zip-recover");
    if (entries.length === 0) return null;

    const files = entries.filter((e) => !isDirectory(e));
    const totalSize = files.reduce((sum, e) => sum + e.uncompressedSize, 0);

    // Map each row to its index among the encrypted entries (or -1 if not encrypted),
    // so an encrypted row can be selected as the recovery target.
    let encCount = 0;
    const encIndex = entries.map((e) => (e.encrypted ? encCount++ : -1));

    return (
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-muted-foreground">{t("contents_title")}</h2>
                <span className="text-xs text-muted-foreground tabular-nums">
                    {t("contents_summary", { files: files.length, size: formatBytes(totalSize) })}
                </span>
            </div>

            <ul className="flex flex-col gap-1.5">
                {entries.map((e, i) => {
                    const dir = isDirectory(e);
                    const ei = encIndex[i];
                    const selectable = ei !== -1;
                    const isSelected = selectable && ei === selected;

                    const content = (
                        <>
                            <span className="flex min-w-0 items-center gap-2">
                                {dir ? (
                                    <RiFolder3Line aria-hidden className="flex-none text-muted-foreground" />
                                ) : (
                                    <RiFile3Line aria-hidden className="flex-none text-muted-foreground" />
                                )}
                                <span className="min-w-0 truncate font-mono text-sm" dir="ltr">
                                    {e.name}
                                </span>
                            </span>

                            <span className="flex flex-none items-center gap-2">
                                {!dir && (
                                    <span className="text-xs tabular-nums text-muted-foreground">
                                        {formatBytes(e.uncompressedSize)}
                                    </span>
                                )}
                                {e.encrypted ? (
                                    <Badge
                                        variant={e.encryption === "aes" ? "destructive" : "secondary"}
                                        className="gap-1"
                                    >
                                        <RiLockLine aria-hidden />
                                        {encryptionLabel(e)}
                                    </Badge>
                                ) : (
                                    !dir && (
                                        <span className="text-xs text-muted-foreground">{t("not_encrypted")}</span>
                                    )
                                )}
                            </span>
                        </>
                    );

                    return (
                        <li key={`${e.name}-${i}`}>
                            {selectable ? (
                                <button
                                    type="button"
                                    onClick={() => onSelect(ei)}
                                    aria-pressed={isSelected}
                                    title={t("select_target")}
                                    className={cn(
                                        "flex w-full items-center justify-between gap-3 rounded-md border bg-background p-2.5 text-start transition-colors hover:border-primary/40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                        isSelected ? "border-primary ring-1 ring-primary" : "border-border",
                                    )}
                                >
                                    {content}
                                </button>
                            ) : (
                                <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background p-2.5">
                                    {content}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
