"use client"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import {
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Textarea,
} from "@/components/shared/shadcn-ui"
import { useBaseConverterStore } from "../store"
import { ENCODINGS, bytesToText, decodeText, encodeText, type EncodingT } from "../lib"

/** Longer text is refused, so the page stays fast. */
const MAX_TEXT_LENGTH = 100_000

/**
 * Text <-> Base64, Base64URL, Base32 or hex, both ways: type the text to encode it, or the encoded text to
 * decode it. Nothing typed here is saved.
 */
export function TextEncodingCard() {
    const { t } = useTranslation()
    const encoding = useBaseConverterStore(s => s.encoding)
    const setEncoding = (value: string) => useBaseConverterStore.getState().set({ encoding: value as EncodingT })
    // the side typed last; the other side is computed from it
    const [source, setSource] = useState<{ side: "text" | "encoded"; value: string }>({ side: "text", value: "Hello, World!" })

    const { text, encoded, error } = useMemo(() => {
        if (source.side === "text") return { text: source.value, encoded: encodeText(source.value, encoding), error: "" }
        const decoded = decodeText(source.value, encoding)
        if (!decoded.ok) {
            const message = decoded.error.kind === "char"
                ? t("text_error_char", { char: decoded.error.char, encoding: t(`encoding_name_${encoding}`) })
                : t("text_error_length")
            return { text: "", encoded: source.value, error: message }
        }
        const plain = bytesToText(decoded.bytes)
        return plain === null
            ? { text: "", encoded: source.value, error: t("text_error_binary", { n: decoded.bytes.length }) }
            : { text: plain, encoded: source.value, error: "" }
    }, [source, encoding, t])

    const field = "min-h-32 font-mono text-sm"
    return (
        <section className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground" aria-labelledby="text-encoder-title">
            <div className="flex flex-col gap-0.5">
                <h2 id="text-encoder-title" className="text-sm font-medium">{t("text_title")}</h2>
                <p className="text-xs text-muted-foreground">{t("text_hint")}</p>
            </div>

            <div className="flex flex-col gap-1.5 sm:w-64">
                <Label htmlFor="text-encoding">{t("text_encoding")}</Label>
                <Select value={encoding} onValueChange={setEncoding}>
                    <SelectTrigger id="text-encoding" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {ENCODINGS.map(item => <SelectItem key={item} value={item}>{t(`encoding_name_${item}`)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="text-plain">{t("text_plain")}</Label>
                    <Textarea
                        id="text-plain"
                        value={text}
                        maxLength={MAX_TEXT_LENGTH}
                        onChange={e => setSource({ side: "text", value: e.target.value })}
                        className={field}
                        spellCheck={false}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="text-encoded">{t("text_encoded", { encoding: t(`encoding_name_${encoding}`) })}</Label>
                    <Textarea
                        id="text-encoded"
                        dir="ltr"
                        value={encoded}
                        maxLength={MAX_TEXT_LENGTH * 4}
                        onChange={e => setSource({ side: "encoded", value: e.target.value })}
                        aria-invalid={!!error}
                        aria-describedby={error ? "text-encoded-error" : undefined}
                        className={field}
                        spellCheck={false}
                    />
                    {error && <p id="text-encoded-error" role="alert" className="text-xs text-destructive">{error}</p>}
                </div>
            </div>

            <div className="flex flex-col gap-1 rounded-md border p-3">
                <h3 className="text-sm font-semibold">{t(`encoding_name_${encoding}`)}</h3>
                <p className="text-sm leading-relaxed">{t(`encoding_about_${encoding}`)}</p>
                <p className="text-xs text-muted-foreground">{t("text_not_encryption")}</p>
            </div>
        </section>
    )
}
