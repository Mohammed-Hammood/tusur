"use client"
import { ChangeEvent, ClipboardEvent, DragEvent, useCallback, useEffect, useId, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Check, RefreshCw } from "lucide-react"
import { cn } from "@/shared/lib";
import { Button, Input, Label } from "@/components/shared/shadcn-ui"

/** What the component reports to its parent on every change. */
export type RandomCharactersT = {
    /** The characters shown to the user. */
    code: string
    /** What the user typed. */
    input: string
    /** True when the typed text equals the shown characters. */
    verified: boolean
}

export type RandomCharactersVerificationPropsT = {
    onChange: (value: RandomCharactersT) => void
    charactersNumber?: number
    /** Show new characters when the user types the full length but gets it wrong. */
    reset?: boolean
    className?: string
}

/**
 * Letters and digits that cannot be confused with each other:
 * no 0/O/o, 1/l/I.
 */
const CHARSET = "23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ"
const DEFAULT_CHARACTERS_NUMBER = 5

/** Random characters from the secure generator. Bytes above the limit are skipped to avoid modulo bias. */
function generateRandomCharacters(length: number): string {
    const limit = 256 - (256 % CHARSET.length)
    let result = ""
    while (result.length < length) {
        const bytes = crypto.getRandomValues(new Uint8Array(length))
        for (const byte of bytes) {
            if (byte < limit && result.length < length) result += CHARSET[byte % CHARSET.length]
        }
    }
    return result
}

/** Asks the user to type the characters shown, to confirm a dangerous action. */
export function RandomCharactersVerification({
    onChange,
    charactersNumber = DEFAULT_CHARACTERS_NUMBER,
    reset = false,
    className,
}: RandomCharactersVerificationPropsT) {
    const { t } = useTranslation("random-characters")
    const id = useId()
    const [code, setCode] = useState("")
    const [input, setInput] = useState("")

    // Keeps the latest callback without making the effect below depend on it.
    const onChangeRef = useRef(onChange)
    // declared before the effect that reports, so that effect always calls the latest callback
    useEffect(() => {
        onChangeRef.current = onChange
    }, [onChange])

    const verified = code !== "" && input === code
    const isWrong = code !== "" && input.length === code.length && !verified

    const regenerate = useCallback(() => {
        setCode(generateRandomCharacters(charactersNumber))
        setInput("")
    }, [charactersNumber])

    // The characters are generated after mount, so the server and the browser never render different ones.
    // (A random value can't be computed during render for the same reason, so this effect is needed.)
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        regenerate()
    }, [regenerate])

    useEffect(() => {
        onChangeRef.current({ code, input, verified })
    }, [code, input, verified])

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        if (reset && value.length === code.length && value !== code) {
            regenerate()
            return
        }
        setInput(value)
    }

    // The user has to type the characters, not paste them.
    const blockPaste = (e: ClipboardEvent<HTMLInputElement> | DragEvent<HTMLInputElement>) => e.preventDefault()

    return (
        <div className={cn("flex w-full flex-col gap-2", className)}>
            <Label htmlFor={id}>{t("code_label")}</Label>
            <div className="flex items-center gap-2">
                <div
                    id={`${id}-code`}
                    dir="ltr"
                    className="flex-1 select-none rounded-md bg-slate-600 p-3 text-center font-mono text-lg tracking-[0.25em] text-white"
                >
                    {code || "\u00A0"}
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={regenerate}
                    title={t("new_characters")}
                    aria-label={t("new_characters")}
                >
                    <RefreshCw className="size-4" />
                </Button>
            </div>
            <Input
                id={id}
                dir="ltr"
                value={input}
                onChange={handleChange}
                onPaste={blockPaste}
                onDrop={blockPaste}
                maxLength={code.length || charactersNumber}
                placeholder={t("code_placeholder")}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-describedby={`${id}-code`}
                aria-invalid={isWrong}
                className={cn("font-mono", isWrong && "border-destructive")}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{t("case_sensitive_hint")}</span>
                <span dir="ltr" className="flex items-center gap-1">
                    {verified && <Check className="size-3.5 text-green-600" aria-label={t("verified")} />}
                    {input.length}/{code.length}
                </span>
            </div>
        </div>
    )
}
