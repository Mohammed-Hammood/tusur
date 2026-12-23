"use client";

import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/components/shared/hooks";
import type { QrStudioStyleT } from "../types";
import { QR_RENDER_DEBOUNCE_MS } from "../constants";
import { renderQrPng } from "../lib/render-qr";

type QrImage = { png: string; error: "too_long" | null };
const EMPTY: QrImage = { png: "", error: null };

/** The PNG of a text, made again shortly after the text or the look stops changing. */
export function useQrImage(text: string, style: QrStudioStyleT): QrImage {
    const debounced = useDebouncedValue(text, QR_RENDER_DEBOUNCE_MS);
    // the image remembers the text it was made from: an emptied form shows nothing at once
    const [image, setImage] = useState<QrImage & { text: string }>({ ...EMPTY, text: "" });

    useEffect(() => {
        if (!debounced) return;
        let cancelled = false;
        renderQrPng(debounced, style)
            .then((png) => !cancelled && setImage({ png, error: null, text: debounced }))
            // the only failure of the encoder: more data than a QR code holds
            .catch(() => !cancelled && setImage({ png: "", error: "too_long", text: debounced }));
        return () => {
            cancelled = true;
        };
    }, [debounced, style]);

    return text && image.text ? { png: image.png, error: image.error } : EMPTY;
}
