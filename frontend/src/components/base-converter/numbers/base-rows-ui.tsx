"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiAddLine, RiCheckLine, RiCloseLine, RiDeleteBack2Line, RiFileCopyLine } from "react-icons/ri"
import {
    Button,
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { COMMON_BASES, MAX_BASE, MAX_INPUT_LENGTH, MIN_BASE, baseName, digitsRange, subscript, type ParseErrorT } from "../lib"
import type { BaseConverterT, BaseRowT } from "../hooks"

type Props = { converter: BaseConverterT }

const ALL_BASES = Array.from({ length: MAX_BASE - MIN_BASE + 1 }, (_, i) => i + MIN_BASE)

/** The message of a number that cannot be read. */
function errorText(t: ReturnType<typeof useTranslation>["t"], error: ParseErrorT, base: number): string {
    switch (error.kind) {
        case "empty": return t("error_empty")
        case "length": return t("error_length", { max: MAX_INPUT_LENGTH })
        case "format": return t("error_format")
        case "digit": return t("error_digit", { char: error.char, base, digits: digitsRange(base) })
    }
}

function CopyButton({ text, label }: { text: string; label: string }) {
    const { t } = useTranslation()
    const [copied, setCopied] = useState(false)
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
        } catch {
            // the clipboard is blocked: nothing to do
        }
    }
    return (
        <Button type="button" variant="ghost" size="icon" onClick={copy} disabled={!text} aria-label={copied ? t("copied") : label} title={copied ? t("copied") : label}>
            {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
        </Button>
    )
}

function BaseRow({ row, converter: c }: { row: BaseRowT; converter: BaseConverterT }) {
    const { t } = useTranslation()
    const id = `base-${row.base}`
    const error = row.active && !c.parsed.ok && c.parsed.error.kind !== "empty" ? errorText(t, c.parsed.error, row.base) : ""
    const name = baseName(t, row.base)
    return (
        <li className={cn("flex flex-col gap-1.5 rounded-md border p-2.5", row.active && "border-highlight bg-highlight/5")}>
            <div className="flex items-center justify-between gap-2">
                <label htmlFor={id} className="flex min-w-0 items-baseline gap-2">
                    <span className="shrink-0 text-sm font-semibold">{t("base_n", { n: row.base })}</span>
                    {name !== t("base_n", { n: row.base }) && <span className="truncate text-xs text-muted-foreground">{name}</span>}
                </label>
                <div className="flex shrink-0 items-center">
                    <span dir="ltr" className="me-1 hidden text-[11px] text-muted-foreground sm:inline">{digitsRange(row.base)}</span>
                    <CopyButton text={row.text.replace(/\s/g, "")} label={t("copy_base", { n: row.base })} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => c.removeBase(row.base)} disabled={c.bases.length <= 1} aria-label={t("remove_base", { n: row.base })} title={t("remove_base", { n: row.base })}>
                        <RiCloseLine aria-hidden />
                    </Button>
                </div>
            </div>
            <div className="relative">
                <Input
                    id={id}
                    dir="ltr"
                    value={row.text}
                    onChange={e => c.setValue(e.target.value, row.base)}
                    maxLength={MAX_INPUT_LENGTH}
                    inputMode={row.base <= 10 ? "decimal" : "text"}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    placeholder={t("placeholder", { digits: digitsRange(row.base) })}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : row.cut ? `${id}-cut` : undefined}
                    className="pe-8 font-mono text-base tabular-nums"
                />
                <span dir="ltr" aria-hidden className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{subscript(row.base)}</span>
            </div>
            {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
            {row.cut && <p id={`${id}-cut`} className="text-xs text-muted-foreground">{t("cut_hint", { n: c.precision })}</p>}
        </li>
    )
}

/** One field per base: typing in any of them converts the number to all the others. */
export function BaseRows({ converter: c }: Props) {
    const { t } = useTranslation()
    const [picked, setPicked] = useState("")
    const quick = COMMON_BASES.filter(b => !c.bases.includes(b))
    const others = ALL_BASES.filter(b => !c.bases.includes(b))

    return (
        <section className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground" aria-labelledby="base-rows-title">
            <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                    <h2 id="base-rows-title" className="text-sm font-medium">{t("numbers_title")}</h2>
                    <p className="text-xs text-muted-foreground">{t("numbers_hint")}</p>
                </div>
                <Button type="button" variant="secondary" size="sm" className="shrink-0 gap-1.5" onClick={c.clear} disabled={!c.value}>
                    <RiDeleteBack2Line aria-hidden />
                    {t("clear")}
                </Button>
            </div>

            <ul className="flex flex-col gap-2">
                {c.rows.map(row => <BaseRow key={row.base} row={row} converter={c} />)}
            </ul>

            {c.canAdd && others.length > 0 && (
                <div className="flex flex-col gap-2 border-t pt-3">
                    <span className="text-sm font-medium">{t("add_base")}</span>
                    {quick.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {quick.map(b => (
                                <Button key={b} type="button" variant="outline" size="sm" className="gap-1" onClick={() => c.addBase(b)} title={baseName(t, b)}>
                                    <RiAddLine aria-hidden />
                                    {b}
                                </Button>
                            ))}
                        </div>
                    )}
                    <div className="flex gap-2">
                        <Select value={picked} onValueChange={setPicked}>
                            <SelectTrigger className="w-full border border-solid border-input" aria-label={t("add_base_pick")}>
                                <SelectValue placeholder={t("add_base_pick")} />
                            </SelectTrigger>
                            <SelectContent className="max-h-[min(24rem,var(--radix-select-content-available-height))]">
                                {others.map(b => (
                                    <SelectItem key={b} value={String(b)} textValue={`${b}`}>
                                        {t("base_n", { n: b })}{baseName(t, b) !== t("base_n", { n: b }) ? ` · ${baseName(t, b)}` : ""}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button type="button" className="gap-1.5" disabled={!picked} onClick={() => { c.addBase(Number(picked)); setPicked("") }}>
                            <RiAddLine aria-hidden />
                            {t("add")}
                        </Button>
                    </div>
                </div>
            )}
        </section>
    )
}
