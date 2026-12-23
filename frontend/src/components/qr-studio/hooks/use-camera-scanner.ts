"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { QR_SCAN_INTERVAL_MS } from "../constants";
import { decodeImageData, readPixels } from "../lib/decode-qr";
import type { CameraError } from "../types";

/**
 * The camera of the device, read for QR codes. The picture never leaves the device.
 * The camera stops after the first code (`onResult`), when `stop()` is called and when the page closes.
 */
export function useCameraScanner(onResult: (text: string) => void) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const onResultRef = useRef(onResult);
    const [active, setActive] = useState(false);
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState<CameraError | null>(null);

    useEffect(() => {
        onResultRef.current = onResult;
    }, [onResult]);

    const stop = useCallback(() => {
        clearTimeout(timerRef.current);
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        setActive(false);
    }, []);

    const start = useCallback(async () => {
        // reads the picture every QR_SCAN_INTERVAL_MS until a code is found or the camera stops
        const tick = () => {
            const video = videoRef.current;
            if (!video || !streamRef.current) return;
            if (video.readyState >= video.HAVE_CURRENT_DATA && video.videoWidth > 0) {
                canvasRef.current ??= document.createElement("canvas");
                const pixels = readPixels(video, video.videoWidth, video.videoHeight, canvasRef.current);
                const text = pixels ? decodeImageData(pixels) : null;
                if (text !== null) {
                    stop();
                    onResultRef.current(text);
                    return;
                }
            }
            timerRef.current = setTimeout(tick, QR_SCAN_INTERVAL_MS);
        };

        setError(null);
        if (!navigator.mediaDevices?.getUserMedia) {
            // no camera API, or the page is not on https
            setError("unsupported");
            return;
        }
        setStarting(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
            streamRef.current = stream;
            const video = videoRef.current;
            if (video) {
                video.srcObject = stream;
                await video.play().catch(() => undefined);
            }
            setActive(true);
            tick();
        } catch (e) {
            const name = e instanceof DOMException ? e.name : "";
            setError(name === "NotAllowedError" || name === "SecurityError" ? "denied" : name === "NotFoundError" || name === "OverconstrainedError" ? "not_found" : "failed");
        } finally {
            setStarting(false);
        }
    }, [stop]);

    useEffect(() => stop, [stop]);

    return { videoRef, active, starting, error, start, stop };
}
