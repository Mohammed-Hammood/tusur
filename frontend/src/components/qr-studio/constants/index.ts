import type { QrStudioStyleT } from "../types";
import type { QrFields, QrKind, WifiSecurity } from "../types";

export const QR_KINDS: readonly QrKind[] = ["text", "url", "wifi", "email", "phone", "sms"];
export const WIFI_SECURITIES: readonly WifiSecurity[] = ["WPA", "WEP", "nopass"];

export const EMPTY_FIELDS: QrFields = {
    text: "",
    url: "",
    ssid: "",
    password: "",
    security: "WPA",
    hidden: false,
    email: "",
    subject: "",
    body: "",
    phone: "",
    message: "",
};

/** Longest text typed in the form (a QR code holds at most ~2950 bytes at level "L"). */
export const QR_TEXT_MAX = 2000;
/** The preview is made again this long after the last key. */
export const QR_RENDER_DEBOUNCE_MS = 200;
/** The camera picture is read this often. */
export const QR_SCAN_INTERVAL_MS = 150;
/** Images are scaled down to this side before reading (faster, and big photos still work). */
export const QR_IMAGE_MAX_SIDE = 1600;
/** Larger image files are refused. */
export const QR_IMAGE_MAX_BYTES = 20 * 1024 * 1024;
export const QR_HISTORY_LIMIT = 20;
/** Below this contrast between the two colors, many scanners fail. */
export const QR_MIN_CONTRAST = 4;

/** Error correction levels of a QR code: how much of it can be damaged or covered and still be read (7% ... 30%). */
export const QR_STUDIO_EC_LEVELS = ["L", "M", "Q", "H"] as const;

/** Side of the downloaded PNG, in pixels. */
export const QR_STUDIO_SIZE_LIMITS = { min: 128, max: 1024, step: 32 } as const;
/** The quiet zone around the code, in modules (scanners need at least 4 to find it reliably). */
export const QR_STUDIO_MARGIN_LIMITS = { min: 0, max: 8 } as const;

/** The look of a new QR code (and what "Reset" brings back). */
export const QR_STUDIO_DEFAULT_STYLE: QrStudioStyleT = {
    size: 512,
    margin: 4,
    ecLevel: "M",
    dark: "#000000",
    light: "#ffffff",
};
