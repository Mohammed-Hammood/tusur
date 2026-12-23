"use client";

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RiFolderZipLine } from "react-icons/ri";
import { cn } from "@/shared/lib";

type Props = {
    fileName: string;
    onFile: (file: File) => void;
};

/** Drag-and-drop / click target for choosing a local .zip. */
export function ZipDropzone({ fileName, onFile }: Props) {
    const { t } = useTranslation("zip-recover");
    const inputRef = useRef<HTMLInputElement>(null);
    const [drag, setDrag] = useState(false);

    return (
        <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                const f = e.dataTransfer.files?.[0];
                if (f) onFile(f);
            }}
            className={cn(
                "flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border bg-card p-8 text-center text-card-foreground transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                drag && "border-primary bg-primary/5",
            )}
        >
            <input
                ref={inputRef}
                type="file"
                accept=".zip,application/zip"
                className="hidden"
                onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onFile(f);
                }}
            />
            <RiFolderZipLine aria-hidden className="size-8 text-primary" />
            <span className="font-medium">{fileName || t("dropzone_title")}</span>
            <span className="text-sm text-muted-foreground">{t("dropzone_hint")}</span>
        </button>
    );
}
