"use client"
import { useTranslation } from "react-i18next"
import { RiExternalLinkLine } from "react-icons/ri"
import { getLearningLinks } from "../lib/learning"
import { SECTION_CLASS } from "../constants"

/** Official docs and tutorials of a technology. */
export function LearningLinks({ id }: { id: string }) {
    const { t } = useTranslation("technologies")
    const links = getLearningLinks(id)
    if (links.length === 0) return null

    return (
        <section className={SECTION_CLASS}>
            <h2 className="font-semibold">{t("learning_resources")}</h2>
            <ul className="flex flex-col gap-1">
                {links.map((url) => (
                    <li key={url}>
                        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm hover:underline">
                            <bdi dir="ltr" className="break-all">{url.replace(/^https:\/\/(www\.)?/, "")}</bdi>
                            <RiExternalLinkLine className="size-3.5 shrink-0" aria-hidden />
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    )
}
