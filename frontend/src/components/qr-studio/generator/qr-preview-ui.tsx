"use client";

import { useTranslation } from "react-i18next";
import { RiCheckLine, RiDownload2Line, RiFileCopyLine, RiImageLine, RiQrCodeLine } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import type { QrStudioStyleT } from "../types";
import { useCopyStatus } from "../hooks/use-copy-status";
import { copyPng, copyText, downloadFile, renderQrSvg } from "../lib";

type Props = {
    payload: string;
    png: string;
    error: "too_long" | null;
    style: QrStudioStyleT;
    /** Called once per download or copy: the code goes to "Recent". */
    onUse: () => void;
};

/** The code, and the buttons that save or copy it. */
export function QrPreview({ payload, png, error, style, onUse }: Props) {
    const { t } = useTranslation("qr-studio");
    const { copied, run } = useCopyStatus();
    const ready = !!png && !error;

    const downloadPng = () => {
        downloadFile(png, "qr-code.png");
        onUse();
    };
    const downloadSvg = async () => {
        downloadFile(new Blob([await renderQrSvg(payload, style)], { type: "image/svg+xml" }), "qr-code.svg");
        onUse();
    };
    const copyImage = () => run("image", async () => {
        const ok = await copyPng(png);
        if (ok) onUse();
        return ok;
    });

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="flex aspect-square w-full max-w-72 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40">
                {ready ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a data URL made in the browser
                    <img src={png} alt={t("preview_alt")} className="size-full object-contain [image-rendering:pixelated]" />
                ) : (
                    <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted-foreground">
                        <RiQrCodeLine aria-hidden className="size-12 opacity-40" />
                        <span role={error ? "alert" : undefined} className={error ? "text-destructive" : undefined}>
                            {error ? t("error_too_long") : t("preview_empty")}
                        </span>
                    </div>
                )}
            </div>

            <div className="flex w-full flex-wrap gap-2">
                <Button type="button" className="gap-2" disabled={!ready} onClick={downloadPng}>
                    <RiDownload2Line aria-hidden className="size-4" />{t("download_png")}
                </Button>
                <Button type="button" variant="outline" className="gap-2" disabled={!ready} onClick={downloadSvg}>
                    <RiImageLine aria-hidden className="size-4" />{t("download_svg")}
                </Button>
                <Button type="button" variant="outline" className="gap-2" disabled={!ready} onClick={copyImage}>
                    {copied === "image" ? <RiCheckLine aria-hidden className="size-4 text-green-600" /> : <RiFileCopyLine aria-hidden className="size-4" />}
                    {copied === "image" ? t("copied") : t("copy_image")}
                </Button>
                <Button type="button" variant="outline" className="gap-2" disabled={!ready} onClick={() => run("text", () => copyText(payload))}>
                    {copied === "text" ? <RiCheckLine aria-hidden className="size-4 text-green-600" /> : <RiFileCopyLine aria-hidden className="size-4" />}
                    {copied === "text" ? t("copied") : t("copy_text")}
                </Button>
            </div>
            {ready && <p className="w-full text-xs text-muted-foreground">{t("png_size", { size: style.size })}</p>}
        </div>
    );
}
