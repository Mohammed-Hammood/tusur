// Turns the "Create" form into the text of a QR code, and the text of a scanned code back into fields.
// No React and no imports besides types, so the tests run it directly (tests/qr-studio.test.mjs).
import type { ParsedQr, QrFields, QrKind, WifiSecurity } from "../types";

/** Wi-Fi and MECARD values escape \ ; , : and " with a backslash. */
const escapeWifi = (value: string): string => value.replace(/([\\;,:"])/g, "\\$1");

/** Adds https:// to an address typed without a scheme ("example.com"). */
export function normalizeUrl(url: string): string {
    const trimmed = url.trim();
    if (!trimmed) return "";
    return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** The text stored in the QR code, or "" when the form has nothing to encode yet. */
export function buildPayload(kind: QrKind, f: QrFields): string {
    switch (kind) {
        case "text":
            return f.text;
        case "url":
            return normalizeUrl(f.url);
        case "wifi": {
            if (!f.ssid) return "";
            const password = f.security === "nopass" ? "" : `P:${escapeWifi(f.password)};`;
            return `WIFI:T:${f.security};S:${escapeWifi(f.ssid)};${password}${f.hidden ? "H:true;" : ""};`;
        }
        case "email": {
            const email = f.email.trim();
            if (!email) return "";
            const query = new URLSearchParams();
            if (f.subject) query.set("subject", f.subject);
            if (f.body) query.set("body", f.body);
            // URLSearchParams writes spaces as "+", mail apps expect %20
            const params = query.toString().replace(/\+/g, "%20");
            return `mailto:${email}${params ? `?${params}` : ""}`;
        }
        case "phone": {
            const phone = f.phone.replace(/[^\d+*#]/g, "");
            return phone ? `tel:${phone}` : "";
        }
        case "sms": {
            const phone = f.phone.replace(/[^\d+*#]/g, "");
            return phone ? `SMSTO:${phone}:${f.message}` : "";
        }
    }
}

/** Splits "K:value;K:value;" on the ";" that are not escaped, and unescapes the values. */
function readFields(body: string): Record<string, string> {
    const fields: Record<string, string> = {};
    let key = "";
    let value = "";
    let inValue = false;
    for (let i = 0; i < body.length; i++) {
        const ch = body[i];
        if (ch === "\\" && i + 1 < body.length) {
            if (inValue) value += body[++i];
            else key += body[++i];
        } else if (!inValue && ch === ":") {
            inValue = true;
        } else if (ch === ";") {
            if (key) fields[key.toUpperCase()] = value;
            key = "";
            value = "";
            inValue = false;
        } else if (inValue) {
            value += ch;
        } else {
            key += ch;
        }
    }
    if (key) fields[key.toUpperCase()] = value;
    return fields;
}

const safeDecode = (value: string): string => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

/** What a scanned text is: a link, a Wi-Fi network, an email, a phone number, an SMS, or plain text. */
export function parsePayload(raw: string): ParsedQr {
    const text = raw.trim();

    if (/^WIFI:/i.test(text)) {
        const f = readFields(text.slice(5));
        const type = (f.T ?? "").toUpperCase();
        const security: WifiSecurity = type === "WEP" ? "WEP" : type === "" || type === "NOPASS" ? "nopass" : "WPA";
        return { kind: "wifi", ssid: f.S ?? "", password: f.P ?? "", security, hidden: (f.H ?? "").toLowerCase() === "true" };
    }

    if (/^mailto:/i.test(text)) {
        const [address, query = ""] = text.slice(7).split("?");
        const params = new URLSearchParams(query.replace(/\+/g, "%2B"));
        return { kind: "email", email: safeDecode(address), subject: params.get("subject") ?? "", body: params.get("body") ?? "" };
    }
    if (/^MATMSG:/i.test(text)) {
        const f = readFields(text.slice(7));
        return { kind: "email", email: f.TO ?? "", subject: f.SUB ?? "", body: f.BODY ?? "" };
    }

    if (/^tel:/i.test(text)) return { kind: "phone", phone: text.slice(4) };

    const smsto = /^SMSTO:([^:]*):?([\s\S]*)$/i.exec(text);
    if (smsto) return { kind: "sms", phone: smsto[1], message: smsto[2] };
    const sms = /^sms:([^?]*)(?:\?body=([\s\S]*))?$/i.exec(text);
    if (sms) return { kind: "sms", phone: sms[1], message: safeDecode(sms[2] ?? "") };

    if (/^https?:\/\/\S+$/i.test(text)) return { kind: "url", url: text };
    // "www.example.com" without a scheme
    if (/^www\.[^\s/]+\.[^\s]+$/i.test(text)) return { kind: "url", url: `https://${text}` };

    return { kind: "text", text: raw };
}

/** The form fields that make the same code again (the "Recent" list opens a scanned code in "Create"). */
export function fieldsFromParsed(parsed: ParsedQr): { kind: QrKind; fields: Partial<QrFields> } {
    switch (parsed.kind) {
        case "text":
            return { kind: "text", fields: { text: parsed.text } };
        case "url":
            return { kind: "url", fields: { url: parsed.url } };
        case "wifi":
            return { kind: "wifi", fields: { ssid: parsed.ssid, password: parsed.password, security: parsed.security, hidden: parsed.hidden } };
        case "email":
            return { kind: "email", fields: { email: parsed.email, subject: parsed.subject, body: parsed.body } };
        case "phone":
            return { kind: "phone", fields: { phone: parsed.phone } };
        case "sms":
            return { kind: "sms", fields: { phone: parsed.phone, message: parsed.message } };
    }
}
