"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { UNIT_CATEGORIES, unitCategory } from "../constants";
import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";
import { categorySlug } from "../hooks";
import { CATEGORY_ICONS, categoryName } from "../lib";
import type { UnitConverterT } from "../hooks"

type Props = { converter: UnitConverterT }

/**
 * Every category, as real links (/unit-converter/area) so they can be shared and found by search engines;
 * a click switches the category in place, without reloading the page.
 */
export function UnitConverterCategories({ converter: c }: Props) {
    const { t } = useTranslation()

    return (
        <nav className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground" aria-label={t("categories_title")}>
            <h2 className="text-sm font-medium">{t("categories_title")}</h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {UNIT_CATEGORIES.map(category => {
                    const Icon = CATEGORY_ICONS[category]
                    const isActive = category === c.category
                    return (
                        <li key={category} className="min-w-0">
                            <Link
                                href={AppRoutes.unit_converter_category({ category: categorySlug(category) })}
                                onClick={e => { e.preventDefault(); c.setCategory(category) }}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "flex min-w-0 items-center gap-2 rounded-md border p-2 text-sm text-inherit no-underline transition-colors hover:border-highlight focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                    isActive && "border-highlight bg-highlight/5 font-semibold",
                                )}
                            >
                                <Icon aria-hidden className="size-4 shrink-0 text-highlight" />
                                <span className="min-w-0 flex-1 truncate">{categoryName(t, category)}</span>
                                <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{unitCategory(category).units.length}</span>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
