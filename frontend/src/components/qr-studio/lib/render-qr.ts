import QRCode from "qrcode";
import type { QrStudioStyleT } from "../types";

const options = (style: QrStudioStyleT) => ({
    errorCorrectionLevel: style.ecLevel,
    margin: style.margin,
    color: { dark: style.dark, light: style.light },
});

/** The code as a PNG data URL, `style.size` pixels wide. Throws when the text is too long for a QR code. */
export const renderQrPng = (text: string, style: QrStudioStyleT): Promise<string> =>
    QRCode.toDataURL(text, { ...options(style), width: style.size });

/** The code as an SVG document (it scales to any size without blur). */
export const renderQrSvg = (text: string, style: QrStudioStyleT): Promise<string> =>
    QRCode.toString(text, { ...options(style), type: "svg" });

/** Saves a data URL or a Blob as a file. */
export function downloadFile(data: string | Blob, fileName: string) {
    const url = typeof data === "string" ? data : URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    if (typeof data !== "string") setTimeout(() => URL.revokeObjectURL(url), 1000);
}

