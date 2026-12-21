"use client"
import { useCallback } from "react"
import { useTranslation } from "react-i18next"
import { categoryKey } from "@/shared/lib/category-key"
import { articleCategoryKey } from "../lib"

/**
 * The translated name of an article category (`article_category_<name>` in articles.json).
 * An old article can still have a category of the shared list (e.g. "programming"): its name comes from common.json,
 * and any other unknown category is shown as it is.
 */
export function useArticleCategoryName(): (category: string) => string {
    const { t } = useTranslation("articles")
    const { t: tc } = useTranslation("common")
    return useCallback(
        (category: string) => t(articleCategoryKey(category), { defaultValue: tc(categoryKey(category), { defaultValue: category }) }),
        [t, tc],
    )
}
