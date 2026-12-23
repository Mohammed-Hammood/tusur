import { QR_STUDIO_DEFAULT_STYLE, QR_STUDIO_EC_LEVELS, QR_STUDIO_MARGIN_LIMITS, QR_STUDIO_SIZE_LIMITS } from "../constants"
import type { QrStudioStyleT } from "../types"

/** What is saved on this device (under `wot:qr-studio`): only the look of the codes (scanned and created codes never are). */
export type QrStudioStorageT = { style: QrStudioStyleT }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const number = (value: unknown, limits: { min: number; max: number }, fallback: number): number =>
    typeof value === "number" && Number.isFinite(value) ? clamp(Math.round(value), limits.min, limits.max) : fallback
const color = (value: unknown, fallback: string): string =>
    typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback

/** Any look (saved, hand-edited, half-filled) -> a valid one; a broken value gets its default. */
export function repairQrStyle(saved: unknown): QrStudioStyleT {
    const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof QrStudioStyleT, unknown>>
    const D = QR_STUDIO_DEFAULT_STYLE
    return {
        size: number(s.size, QR_STUDIO_SIZE_LIMITS, D.size),
        margin: number(s.margin, QR_STUDIO_MARGIN_LIMITS, D.margin),
        ecLevel: QR_STUDIO_EC_LEVELS.includes(s.ecLevel as QrStudioStyleT["ecLevel"]) ? (s.ecLevel as QrStudioStyleT["ecLevel"]) : D.ecLevel,
        dark: color(s.dark, D.dark),
        light: color(s.light, D.light),
    }
}

export const repairQrStudioData = (saved: unknown): QrStudioStorageT =>
    ({ style: repairQrStyle((saved as Partial<QrStudioStorageT> | null)?.style) })
