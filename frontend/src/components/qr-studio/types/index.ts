// Types used only by the QR Studio mini-app.

/** What a QR code holds. "text" is anything that is not one of the others. */
export type QrKind = "text" | "url" | "wifi" | "email" | "phone" | "sms";

export type WifiSecurity = "WPA" | "WEP" | "nopass";

/** The fields of the "Create" form; each kind uses some of them. */
export interface QrFields {
    text: string;
    url: string;
    ssid: string;
    password: string;
    security: WifiSecurity;
    hidden: boolean;
    email: string;
    subject: string;
    body: string;
    phone: string;
    message: string;
}

/** What a scanned code holds, read from its text. */
export type ParsedQr =
    | { kind: "text"; text: string }
    | { kind: "url"; url: string }
    | { kind: "wifi"; ssid: string; password: string; security: WifiSecurity; hidden: boolean }
    | { kind: "email"; email: string; subject: string; body: string }
    | { kind: "phone"; phone: string }
    | { kind: "sms"; phone: string; message: string };

export type QrTab = "create" | "scan";

/** One line of "Recent": kept only while the page is open. */
export interface QrHistoryItem {
    id: string;
    source: "created" | "scanned";
    kind: QrKind;
    text: string;
    at: number;
}

/** Why the camera could not start. */
export type CameraError = "denied" | "not_found" | "unsupported" | "failed";

/** Why an image gave no result. */
export type ImageScanError = "no_code" | "not_image" | "too_big" | "failed";

/** The look of a QR code made in QR Studio. */
export type QrStudioStyleT = {
    /** Side of the PNG, in pixels. */
    size: number;
    /** Quiet zone around the code, in modules. */
    margin: number;
    /** Error correction level. */
    ecLevel: "L" | "M" | "Q" | "H";
    /** Color of the modules and of the background ("#rrggbb"). */
    dark: string;
    light: string;
}
