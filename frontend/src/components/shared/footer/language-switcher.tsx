"use client"
import { useTransition } from "react"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/shared/lib/cn"
import i18nConfig from "@/shared/i18n"
import { LOCALE_NAMES } from "@/shared/constants/locale-names"

const LANGUAGES: { lng: LocaleT; title: string }[] = (["en", "ru", "ar", "fa", "es"] as const).map((lng) => ({ lng, title: LOCALE_NAMES[lng] }))

const localeFromPath = (pathname: string): LocaleT => {
    const first = pathname.split("/")[1] as LocaleT
    return i18nConfig.locales.includes(first) ? first : i18nConfig.defaultLocale
}

type Props = {
    label: string
    className?: string
}

/** One-click language links (same cookie + URL logic as the language modal). */
export function LanguageSwitcher({ label, className }: Props) {
    const pathname = usePathname() || "/"
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const current = localeFromPath(pathname)

    const change = (lng: LocaleT): void => {
        if (lng === current) return
        const secure = window.location.protocol === "https:" ? ";Secure" : ""
        document.cookie = `NEXT_LOCALE=${lng};max-age=${30 * 24 * 60 * 60};path=/;SameSite=Lax${secure}`

        const parts = pathname.split("/")
        if (i18nConfig.locales.includes(parts[1] as LocaleT)) parts.splice(1, 1)
        const rest = parts.join("/")
        const target = `/${lng}${rest === "/" ? "" : rest}${window.location.search}${window.location.hash}`
        startTransition(() => router.push(target))
    }

    return (
        <div role="group" aria-label={label} aria-busy={isPending} className={cn("flex flex-wrap gap-2", className)}>
            {LANGUAGES.map(({ lng, title }) => (
                <button
                    key={lng}
                    type="button"
                    lang={lng}
                    onClick={() => change(lng)}
                    aria-current={lng === current ? "true" : undefined}
                    disabled={isPending}
                    className={cn(
                        "rounded-full border border-current bg-transparent px-3 py-1 text-xs text-inherit transition",
                        "opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                        "disabled:cursor-wait",
                        lng === current && "pointer-events-none font-semibold opacity-100 ring-1 ring-current",
                    )}
                >
                    {title}
                </button>
            ))}
        </div>
    )
}
