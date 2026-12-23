"use client"
import { useEffect, useState } from "react"
import i18nConfig from "@/shared/i18n/i18n-config"
import en from "../../../public/locales/en/common.json"
import ar from "../../../public/locales/ar/common.json"
import fa from "../../../public/locales/fa/common.json"
import es from "../../../public/locales/es/common.json"
import ru from "../../../public/locales/ru/common.json"

/** Only the two texts of this page, not the whole namespaces (they would all ship with it). */
const TEXTS: Record<LocaleT, { title: string; home: string }> = {
    en: { title: en.not_found_title, home: en.nav_home },
    ar: { title: ar.not_found_title, home: ar.nav_home },
    fa: { title: fa.not_found_title, home: fa.nav_home },
    es: { title: es.not_found_title, home: es.nav_home },
    ru: { title: ru.not_found_title, home: ru.nav_home },
}

const RTL: LocaleT[] = ["ar", "fa"]

/** The language of the address (/ar/... is Arabic); the default language has no prefix. */
function localeOfPath(pathname: string): LocaleT {
    const first = pathname.split("/")[1] ?? ""
    return (i18nConfig.locales as string[]).includes(first) ? (first as LocaleT) : i18nConfig.defaultLocale
}

/** The "not found" card of global-not-found.tsx: English on the server, then the language of the address. */
export function NotFoundCard() {
    const [locale, setLocale] = useState<LocaleT>(i18nConfig.defaultLocale)

    useEffect(() => {
        const found = localeOfPath(window.location.pathname)
        document.documentElement.lang = found
        document.documentElement.dir = RTL.includes(found) ? "rtl" : "ltr"
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
        setLocale(found)
    }, [])

    const text = TEXTS[locale]
    const home = locale === i18nConfig.defaultLocale ? "/" : `/${locale}`

    return (
        <main className="flex min-h-screen items-center justify-center p-2.5">
            <div className="flex w-full max-w-[750px] min-h-[140px] flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card p-6 text-center text-card-foreground">
                <h1 className="text-[22px] font-semibold text-foreground max-[600px]:text-[20px]">{text.title}</h1>
                {/* a plain link: this page lives outside the app's router */}
                <a href={home} className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">{text.home}</a>
            </div>
        </main>
    )
}
