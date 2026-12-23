"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import { useAuth } from "@/components/shared/hooks"
import { AppRoutes } from "@/shared/routes"
import { fetchNextUntranslated } from "../api/hadith-api"
import { translationLanguage } from "../lib/translation"
import { useHadithStore } from "../store"
import type { TranslationLanguageT } from "../types"

/** The languages the admins translate into (the English comes with the data). */
const ADMIN_LANGUAGES: readonly TranslationLanguageT[] = ["fa", "es", "ru"]

type StatusT = "idle" | "finding" | "done" | "error"

/**
 * Admins: opens the next hadith of a book without a translation in the reader's translation language (Settings ›
 * Translation), after a hadith or from the start. `language` is null when that setting is not Persian, Spanish or Russian.
 */
export function useNextUntranslated() {
    const { i18n } = useTranslation()
    const { token } = useAuth()
    const router = useRouter()
    const setting = useHadithStore((state) => state.translation)
    const chosen = translationLanguage(setting, i18n.language)
    const language = chosen && ADMIN_LANGUAGES.includes(chosen) ? chosen : null
    const [status, setStatus] = useState<StatusT>("idle")

    const open = async (book: string, after = "") => {
        if (!language) return
        setStatus("finding")
        try {
            const found = await fetchNextUntranslated(book, language, after, token)
            if (!found) return setStatus("done")
            setStatus("idle")
            router.push(AppRoutes.hadith_item({ book, number: found.number }))
        } catch {
            setStatus("error")
        }
    }

    return { language, status, open }
}
