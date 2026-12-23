"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { AppRoutes } from "@/shared/routes"
import { TECHNOLOGY_CATEGORIES } from "../constants"
import { CATEGORY_ICONS } from "../lib/category-icons"
import type { TechnologyCategoryId } from "../types"

/** Links to every category page; the current one is marked. */
export function CategoryNav({ current }: { current?: TechnologyCategoryId }) {
    const { t } = useTranslation("technologies")

    return (
        <nav aria-label={t("category_label")} className="flex flex-col gap-1.5 pt-1">
            <p className="text-sm font-medium">{t("category_label")}</p>
            <ul className="flex flex-wrap gap-1.5">
                {TECHNOLOGY_CATEGORIES.map((id) => {
                    const Icon = CATEGORY_ICONS[id]
                    return (
                        <li key={id}>
                            <Link
                                href={AppRoutes.technologies_category(id)}
                                aria-current={id === current ? "page" : undefined}
                                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-xs text-inherit no-underline transition-colors hover:border-highlight aria-[current=page]:border-highlight aria-[current=page]:bg-highlight/10 aria-[current=page]:text-highlight"
                            >
                                <Icon aria-hidden className="size-3.5 shrink-0" />
                                {t(`category_${id}`)}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
