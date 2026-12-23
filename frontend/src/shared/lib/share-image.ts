/**
 * A text as an image to share (WhatsApp, Instagram...): a hadith, a quote... with its source and a link to the site.
 * Drawn in the browser on a canvas, which shapes Arabic and lays out right-to-left text (the server's image renderer
 * cannot). The layout functions are pure and take a `measure`, so they are tested without a canvas.
 */

/** The width of a text in the font being laid out, in px. */
export type MeasureT = (text: string) => number

const ELLIPSIS = "…"

/** The text cut into lines that fit `maxWidth`: its own line breaks are kept, words never split (a too long word gets a line of its own). */
export function wrapLines(text: string, maxWidth: number, measure: MeasureT): string[] {
    const lines: string[] = []
    for (const paragraph of text.split(/\n+/)) {
        let line = ""
        for (const word of paragraph.split(/\s+/).filter(Boolean)) {
            const candidate = line ? `${line} ${word}` : word
            if (line && measure(candidate) > maxWidth) {
                lines.push(line)
                line = word
            } else {
                line = candidate
            }
        }
        if (line) lines.push(line)
    }
    return lines
}

/** At most `maxLines` lines; when lines are left out the last one kept ends with "…" (words dropped until it fits). */
export function clampLines(lines: string[], maxLines: number, maxWidth: number, measure: MeasureT): { lines: string[]; cut: boolean } {
    if (lines.length <= maxLines) return { lines, cut: false }
    const kept = lines.slice(0, Math.max(1, maxLines))
    let last = kept[kept.length - 1]
    while (last.includes(" ") && measure(`${last}${ELLIPSIS}`) > maxWidth) last = last.slice(0, last.lastIndexOf(" "))
    kept[kept.length - 1] = `${last}${ELLIPSIS}`
    return { lines: kept, cut: true }
}

export type FittedTextT = { size: number; lineHeight: number; lines: string[]; cut: boolean }

/**
 * The biggest of `sizes` (largest first) at which the text fits `maxHeight`; at the smallest size it is cut to fit.
 * `measureAt(size)` measures in the font at that size.
 */
export function fitText(text: string, sizes: number[], lineSpacing: number, maxWidth: number, maxHeight: number, measureAt: (size: number) => MeasureT): FittedTextT {
    for (const size of sizes) {
        const lines = wrapLines(text, maxWidth, measureAt(size))
        const lineHeight = Math.round(size * lineSpacing)
        if (lines.length * lineHeight <= maxHeight) return { size, lineHeight, lines, cut: false }
    }
    const size = sizes[sizes.length - 1]
    const lineHeight = Math.round(size * lineSpacing)
    const measure = measureAt(size)
    return { size, lineHeight, ...clampLines(wrapLines(text, maxWidth, measure), Math.floor(maxHeight / lineHeight), maxWidth, measure) }
}

export type ShareImageThemeT = "light" | "dark"

/** A text of the image in its language: the font and the direction follow it. */
export type ImageTextT = {
    text: string
    /** A language code ("ar", "fa", "en"...). */
    language: string
}

export type ShareImageInputT = {
    /** The top line ("Hadith · World Of Technology"). */
    brand: string
    /** The text itself, as big as it fits. */
    main: ImageTextT
    /** A smaller text under it (a translation, a description); `note` under that, in the interface's language. */
    secondary?: ImageTextT & { note?: string }
    /** The interface is right to left (the note and the source line are in its language). */
    interfaceRtl: boolean
    /** Where it is from: "Book · chapter · number", "— Author". */
    source: string
    /** The language of `source` when it is not the interface's (a quote's author is named in the quote's language). */
    sourceLanguage?: string
    /** The address on the site, as shown (no "https://"). */
    link: string
    theme: ShareImageThemeT
}

/** What the image shows, without its theme (the preview chooses it). */
export type ShareImageContentT = Omit<ShareImageInputT, "theme">

const COLORS: Record<ShareImageThemeT, { background: string; text: string; muted: string; accent: string }> = {
    light: { background: "#fbf8f1", text: "#1f2937", muted: "#6b7280", accent: "#0f766e" },
    dark: { background: "#0f172a", text: "#f1f5f9", muted: "#94a3b8", accent: "#2dd4bf" },
}

const WIDTH = 1080
/** Square at least, a phone story (9:16) at most. */
const MIN_HEIGHT = 1080
const PADDING = 88
const CONTENT_WIDTH = WIDTH - 2 * PADDING
/** Amiri is loaded by the hadith pages, Noto Sans Arabic by globals.css; elsewhere the fallbacks draw. */
const ARABIC_FONT = `"Amiri", "Noto Sans Arabic", serif`
const PERSIAN_FONT = `"Noto Sans Arabic", system-ui, sans-serif`
const LATIN_FONT = `system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
const RTL_LANGUAGES = ["ar", "fa", "ur", "he"]

const isRtl = (language: string) => RTL_LANGUAGES.includes(language.slice(0, 2).toLowerCase())
const fontFor = (language: string) => {
    const code = language.slice(0, 2).toLowerCase()
    return code === "ar" ? ARABIC_FONT : code === "fa" || code === "ur" ? PERSIAN_FONT : LATIN_FONT
}

/** Sizes (largest first) and line spacing of the main text: Arabic script needs more room between its lines. */
const MAIN_TEXT = {
    rtl: { sizes: [58, 52, 46, 42, 38, 34], spacing: 1.75 },
    ltr: { sizes: [54, 48, 43, 39, 35, 31], spacing: 1.45 },
}
const SECONDARY_SIZES = [34, 31, 28, 25]
const MAIN_MAX_HEIGHT = 820
const SECONDARY_MAX_HEIGHT = 420

export type ShareImageT = { blob: Blob; cut: boolean }

/** The image (PNG, 1080 px wide). `cut`: a text was too long and only its beginning is shown. */
export async function drawShareImage(input: ShareImageInputT): Promise<ShareImageT> {
    const mainFont = fontFor(input.main.language)
    const secondaryFont = input.secondary ? fontFor(input.secondary.language) : LATIN_FONT
    // the web fonts must be loaded before they are drawn (the canvas does not wait for them)
    await Promise.all([
        document.fonts.load(`58px ${mainFont}`, input.main.text.slice(0, 40)),
        input.secondary ? document.fonts.load(`34px ${secondaryFont}`, input.secondary.text.slice(0, 40)) : null,
    ]).catch(() => undefined)

    const canvas = document.createElement("canvas")
    const context = canvas.getContext("2d")
    if (!context) throw new Error("No canvas")
    const measureAt = (family: string, weight = 400) => (size: number): MeasureT => {
        context.font = `${weight} ${size}px ${family}`
        return (text) => context.measureText(text).width
    }

    const mainRtl = isRtl(input.main.language)
    const mainStyle = MAIN_TEXT[mainRtl ? "rtl" : "ltr"]
    const main = fitText(input.main.text, mainStyle.sizes, mainStyle.spacing, CONTENT_WIDTH, MAIN_MAX_HEIGHT, measureAt(mainFont))
    const secondary = input.secondary
        ? fitText(input.secondary.text, SECONDARY_SIZES, 1.5, CONTENT_WIDTH, SECONDARY_MAX_HEIGHT, measureAt(secondaryFont))
        : null
    const interfaceFont = input.interfaceRtl ? PERSIAN_FONT : LATIN_FONT
    const sourceRtl = input.sourceLanguage ? isRtl(input.sourceLanguage) : input.interfaceRtl
    // Amiri has no bold: the source line keeps the sans-serif fonts
    const sourceFont = sourceRtl ? PERSIAN_FONT : LATIN_FONT
    const sourceMeasure = measureAt(sourceFont, 600)(28)
    const source = clampLines(wrapLines(input.source, CONTENT_WIDTH, sourceMeasure), 2, CONTENT_WIDTH, sourceMeasure)

    // the blocks from top to bottom: [height, draw at y]
    const blocks: [number, (y: number) => void][] = []
    const colors = COLORS[input.theme]
    const text = (lines: string[], y: number, lineHeight: number, font: string, color: string, rtl: boolean) => {
        context.font = font
        context.fillStyle = color
        context.direction = rtl ? "rtl" : "ltr"
        context.textAlign = "center"
        context.textBaseline = "middle"
        lines.forEach((line, index) => context.fillText(line, WIDTH / 2, y + index * lineHeight + lineHeight / 2))
    }
    blocks.push([40, (y) => text([input.brand], y, 40, `600 26px ${interfaceFont}`, colors.accent, input.interfaceRtl)])
    // room under the accent line for the tall marks of the Arabic (shadda over a lam...)
    blocks.push([80, (y) => {
        context.fillStyle = colors.accent
        context.fillRect(WIDTH / 2 - 40, y + 20, 80, 4)
    }])
    blocks.push([main.lines.length * main.lineHeight, (y) => text(main.lines, y, main.lineHeight, `400 ${main.size}px ${mainFont}`, colors.text, mainRtl)])
    if (secondary && input.secondary) {
        const { language, note } = input.secondary
        blocks.push([48, () => undefined])
        blocks.push([secondary.lines.length * secondary.lineHeight, (y) => text(secondary.lines, y, secondary.lineHeight, `400 ${secondary.size}px ${secondaryFont}`, colors.muted, isRtl(language))])
        if (note) blocks.push([40, (y) => text([note], y + 8, 32, `400 20px ${interfaceFont}`, colors.muted, input.interfaceRtl)])
    }
    blocks.push([56, () => undefined])
    blocks.push([source.lines.length * 40, (y) => text(source.lines, y, 40, `600 28px ${sourceFont}`, colors.accent, sourceRtl)])
    blocks.push([24, () => undefined])
    blocks.push([32, (y) => text([input.link], y, 32, `400 22px ${LATIN_FONT}`, colors.muted, false)])

    const contentHeight = blocks.reduce((sum, [height]) => sum + height, 0)
    canvas.width = WIDTH
    canvas.height = Math.max(MIN_HEIGHT, contentHeight + 2 * PADDING)
    context.fillStyle = colors.background
    context.fillRect(0, 0, canvas.width, canvas.height)
    // a short text sits in the middle of the square
    let y = (canvas.height - contentHeight) / 2
    for (const [height, draw] of blocks) {
        draw(y)
        y += height
    }

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
    if (!blob) throw new Error("No image")
    return { blob, cut: main.cut || Boolean(secondary?.cut) }
}
