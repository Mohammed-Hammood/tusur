"use client"
import { useTranslation } from "react-i18next"
import { RiShieldUserLine } from "react-icons/ri"
import { Card } from "@/components/shared/shadcn-ui"
import { CONTACT_EMAIL } from "@/shared/constants/contact"
import { formatDate } from "@/shared/lib/datetime"

/** When the texts of the page last changed: update it with them. */
const UPDATED = "2026-12-21"
/** The parts of the page, in order: `<key>_title` and `<key>_body` in privacy.json. */
const SECTIONS = ["device", "account", "stats", "dnt", "retention", "others", "choices"] as const

/** What the site keeps about the visitor and the device, why, and for how long (privacy.json). */
export default function PrivacyPage() {
    const { t, i18n } = useTranslation()

    return (
        <main className="flex flex-col gap-2.5">
            <Card className="mx-auto flex w-full max-w-3xl flex-col gap-5 bg-card p-5 text-card-foreground sm:p-8">
                <header className="flex flex-col gap-1">
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                        <RiShieldUserLine aria-hidden className="text-highlight" /> {t("page_title")}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {t("updated", { date: formatDate(`${UPDATED}T12:00:00`, i18n.language, "long") })}
                    </p>
                </header>
                <p className="leading-relaxed">{t("intro")}</p>
                {SECTIONS.map(key => (
                    <section key={key} className="flex flex-col gap-1.5">
                        <h2 className="text-lg font-semibold">{t(`${key}_title`)}</h2>
                        <p className="leading-relaxed">{t(`${key}_body`)}</p>
                    </section>
                ))}
                <section className="flex flex-col gap-1.5">
                    <h2 className="text-lg font-semibold">{t("contact_title")}</h2>
                    <p className="leading-relaxed">
                        {t("contact_body")}{" "}
                        <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="inline-block max-w-full break-words underline underline-offset-4">{CONTACT_EMAIL}</a>
                    </p>
                </section>
            </Card>
        </main>
    )
}
