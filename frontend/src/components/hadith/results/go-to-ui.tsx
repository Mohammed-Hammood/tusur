"use client"
import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import { RiArrowRightLine, RiShuffleLine } from "react-icons/ri"
import { Button, Input, Label } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes"
import { fetchRandomHadithNumber, findHadithNumber } from "../api/hadith-api"
import { useHadithStore } from "../store"

type StatusT = "idle" | "finding" | "random" | "missing" | "error"

/**
 * Above the list of a book: opens a hadith by its number (or the book's reference, "12:3"), or one at random.
 * Both go to the hadith's own page.
 */
export function HadithGoTo() {
    const { t } = useTranslation("hadith")
    const router = useRouter()
    const bookKey = useHadithStore((state) => state.bookKey)
    const loaded = useHadithStore((state) => state.loaded)
    const [value, setValue] = useState("")
    const [status, setStatus] = useState<StatusT>("idle")
    const busy = status === "finding" || status === "random"

    const open = (number: string) => router.push(AppRoutes.hadith_item({ book: bookKey, number }))

    const submit = async (event: FormEvent) => {
        event.preventDefault()
        if (!value.trim() || busy) return
        setStatus("finding")
        try {
            const number = await findHadithNumber(bookKey, value.trim())
            if (number === null) return setStatus("missing")
            open(number)
        } catch {
            setStatus("error")
        }
    }

    const random = async () => {
        setStatus("random")
        try {
            open(await fetchRandomHadithNumber(bookKey))
        } catch {
            setStatus("error")
        }
    }

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-end gap-2">
                <form onSubmit={(event) => void submit(event)} className="flex min-w-0 flex-1 items-end gap-2">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <Label htmlFor="hadith-go-to">{t("go_to_label")}</Label>
                        <Input
                            id="hadith-go-to"
                            value={value}
                            onChange={(event) => {
                                setValue(event.target.value)
                                if (status === "missing" || status === "error") setStatus("idle")
                            }}
                            placeholder={t("go_to_placeholder")}
                            maxLength={50}
                            inputMode="text"
                            aria-invalid={status === "missing"}
                            aria-describedby="hadith-go-to-status"
                        />
                    </div>
                    <Button type="submit" variant="outline" className="gap-2" disabled={!loaded || busy || !value.trim()}>
                        {t("go_to_open")}<RiArrowRightLine className="size-4 rtl:-scale-x-100" aria-hidden />
                    </Button>
                </form>
                <Button type="button" variant="outline" className="gap-2" disabled={!loaded || busy} onClick={() => void random()}>
                    <RiShuffleLine className="size-4" aria-hidden />{t("random_hadith")}
                </Button>
            </div>
            <p id="hadith-go-to-status" role="status" className="min-h-4 text-xs text-muted-foreground">
                {status === "missing" && t("go_to_missing", { n: value.trim() })}
                {status === "error" && t("error_load")}
            </p>
        </div>
    )
}
