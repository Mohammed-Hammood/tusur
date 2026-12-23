"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RiCameraLine, RiCameraOffLine, RiImageAddLine } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { useCameraScanner } from "../hooks/use-camera-scanner";
import { decodeImageFile, parsePayload } from "../lib";
import { useQrStudioStore } from "../store/qr-studio-store";
import type { ImageScanError } from "../types";
import { ScanResult } from "./scan-result-ui";

/** The "Scan" tab: the camera, or an image (chosen, dropped or pasted). Everything is read on the device. */
export function QrScanner() {
    const { t } = useTranslation("qr-studio");
    const addHistory = useQrStudioStore((s) => s.addHistory);
    const tab = useQrStudioStore((s) => s.tab);
    const [result, setResult] = useState<string | null>(null);
    const [imageError, setImageError] = useState<ImageScanError | null>(null);
    const [reading, setReading] = useState(false);
    const [drag, setDrag] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleResult = useCallback(
        (text: string) => {
            setResult(text);
            setImageError(null);
            addHistory({ source: "scanned", kind: parsePayload(text).kind, text });
        },
        [addHistory],
    );
    const camera = useCameraScanner(handleResult);
    const { videoRef, active: cameraActive, starting: cameraStarting, error: cameraError, start: startScanning, stop: stopCamera } = camera;

    const readFile = useCallback(
        async (file: Blob) => {
            stopCamera();
            setReading(true);
            setResult(null);
            const read = await decodeImageFile(file);
            setReading(false);
            if ("text" in read) handleResult(read.text);
            else setImageError(read.error);
        },
        [stopCamera, handleResult],
    );

    // Ctrl+V of a screenshot, while the "Scan" tab is open
    useEffect(() => {
        if (tab !== "scan") return;
        const onPaste = (e: ClipboardEvent) => {
            const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"));
            if (!file) return;
            e.preventDefault();
            void readFile(file);
        };
        window.addEventListener("paste", onPaste);
        return () => window.removeEventListener("paste", onPaste);
    }, [tab, readFile]);

    // leaving the tab turns the camera off
    useEffect(() => {
        if (tab !== "scan") stopCamera();
    }, [tab, stopCamera]);

    const startCamera = () => {
        setResult(null);
        setImageError(null);
        void startScanning();
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-3">
                    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40">
                        <video ref={videoRef} muted playsInline className={cn("size-full object-cover", !cameraActive && "hidden")} />
                        {cameraActive ? (
                            <div aria-hidden className="pointer-events-none absolute inset-[18%] rounded-lg border-4 border-highlight/80 shadow-[0_0_0_9999px_rgb(0_0_0/0.35)]" />
                        ) : (
                            <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted-foreground">
                                <RiCameraLine aria-hidden className="size-12 opacity-40" />
                                <span>{t("camera_hint")}</span>
                            </div>
                        )}
                    </div>
                    {cameraActive ? (
                        <Button type="button" variant="outline" className="gap-2 self-start" onClick={stopCamera}>
                            <RiCameraOffLine aria-hidden className="size-4" />{t("camera_stop")}
                        </Button>
                    ) : (
                        <Button type="button" className="gap-2 self-start" disabled={cameraStarting} onClick={startCamera}>
                            <RiCameraLine aria-hidden className="size-4" />{cameraStarting ? t("camera_starting") : t("camera_start")}
                        </Button>
                    )}
                    {cameraActive && <p role="status" className="text-sm text-muted-foreground">{t("camera_scanning")}</p>}
                    {cameraError && <p role="alert" className="text-sm text-destructive">{t(`camera_error_${cameraError}`)}</p>}
                </div>

                <div className="flex flex-col gap-3">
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
                            const file = e.dataTransfer.files?.[0];
                            if (file) void readFile(file);
                        }}
                        className={cn(
                            "flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-6 text-center transition-colors hover:border-highlight/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                            drag && "border-highlight bg-highlight/10",
                        )}
                    >
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = ""; // the same file can be chosen again
                                if (file) void readFile(file);
                            }}
                        />
                        <RiImageAddLine aria-hidden className="size-10 text-highlight" />
                        <span className="font-medium">{reading ? t("image_reading") : t("dropzone_title")}</span>
                        <span className="text-sm text-muted-foreground">{t("dropzone_hint")}</span>
                    </button>
                    {imageError && <p role="alert" className="text-sm text-destructive">{t(`image_error_${imageError}`)}</p>}
                </div>
            </div>

            {result !== null && <ScanResult text={result} />}
        </div>
    );
}
