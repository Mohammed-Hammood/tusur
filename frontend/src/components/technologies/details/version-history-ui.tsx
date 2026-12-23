"use client"
import { useTranslation } from "react-i18next"
import { getVersions } from "../lib/versions"
import { SECTION_CLASS } from "../constants"

/** The main releases of a technology, oldest first, as a timeline. */
export function VersionHistory({ id }: { id: string }) {
    const { t } = useTranslation("technologies")
    const versions = getVersions(id)
    if (versions.length === 0) return null

    return (
        <section className={SECTION_CLASS}>
            <h2 className="font-semibold">{t("version_history")}</h2>
            <ol className="ms-1 border-s border-highlight/40">
                {versions.map((item) => (
                    <li key={item.version} className="relative flex gap-4 py-1 ps-4 text-sm">
                        <span className="absolute -start-1 top-2.5 size-2 rounded-full bg-highlight" aria-hidden />
                        <span className="w-12 shrink-0 tabular-nums opacity-70">{item.year}</span>
                        <bdi dir="ltr" className="font-medium">{item.version}</bdi>
                    </li>
                ))}
            </ol>
        </section>
    )
}
