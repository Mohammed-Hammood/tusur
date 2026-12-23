"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { AppRoutes } from "@/shared/routes"
import { FIELD_ICONS } from "../lib/field-icons"
import { FIELD_IDS, type FieldId } from "../lib/fields"

/** Links to every field page (frontend, data, devops...); the current one is marked. */
export function FieldNav({ current }: { current?: FieldId }) {
    const { t } = useTranslation("technologies")

    return (
        <nav aria-label={t("fields_label")} className="flex flex-col gap-1.5 pt-1">
            <p className="text-sm font-medium">{t("fields_label")}</p>
            <ul className="flex flex-wrap gap-1.5">
                {FIELD_IDS.map((id) => {
                    const Icon = FIELD_ICONS[id]
                    return (
                        <li key={id}>
                            <Link
                                href={AppRoutes.technologies_field(id)}
                                aria-current={id === current ? "page" : undefined}
                                className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-sm text-inherit no-underline transition-colors hover:border-highlight aria-[current=page]:border-highlight aria-[current=page]:bg-highlight/10 aria-[current=page]:text-highlight"
                            >
                                <Icon aria-hidden className="size-4 shrink-0" />
                                {t(`field_${id}`)}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
