import jsQR from "jsqr";
import { QR_IMAGE_MAX_BYTES, QR_IMAGE_MAX_SIDE } from "../constants";
import type { ImageScanError } from "../types";

/** The text of the QR code in a picture, or null. Inverted codes (light on dark) are read too. */
export function decodeImageData(image: ImageData): string | null {
    return jsQR(image.data, image.width, image.height, { inversionAttempts: "attemptBoth" })?.data ?? null;
}

/** Draws a picture on a canvas (scaled down to QR_IMAGE_MAX_SIDE) and returns its pixels. */
export function readPixels(source: CanvasImageSource, width: number, height: number, canvas?: HTMLCanvasElement): ImageData | null {
    const scale = Math.min(1, QR_IMAGE_MAX_SIDE / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    const target = canvas ?? document.createElement("canvas");
    target.width = w;
    target.height = h;
    const ctx = target.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h);
}

/** Reads the QR code in an image file. The file stays on the device. */
export async function decodeImageFile(file: Blob): Promise<{ text: string } | { error: ImageScanError }> {
    if (!file.type.startsWith("image/")) return { error: "not_image" };
    if (file.size > QR_IMAGE_MAX_BYTES) return { error: "too_big" };
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        return { error: "not_image" };
    }
    try {
        const pixels = readPixels(bitmap, bitmap.width, bitmap.height);
        if (!pixels) return { error: "failed" };
        const text = decodeImageData(pixels);
        return text === null ? { error: "no_code" } : { text };
    } finally {
        bitmap.close();
    }
}
