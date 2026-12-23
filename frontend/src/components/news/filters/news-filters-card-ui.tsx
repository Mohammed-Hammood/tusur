"use client"
import { useTranslation } from "react-i18next"
import { RiNewspaperLine, RiSearchLine } from "react-icons/ri"
import { FilterChips, type FilterChipData } from "@/components/shared/filter-chips"
import { Flag } from "@/components/shared/icons"
import { LanguageSelect, languageFlag, languageLabelKey } from "@/components/shared/language-select"
import { OptionSelect } from "@/components/shared/option-select"
import { Input } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { NEWS_FEEDS } from "@/shared/constants/news-feeds"
import { ALL_SOURCES, DEFAULT_NEWS_SORT, MAX_SEARCH_LENGTH, NEWS_PAGE_SIZES, NEWS_SORTS } from "../constants"
import type { NewsFiltersT } from "../hooks"
import { SourceIcon } from "../source-icon"
import type { NewsLanguageT, NewsPageSizeT, NewsSortT } from "../types"

type NewsFiltersCardProps = {
    filters: NewsFiltersT
    /** The number of articles in the list, after the filters. */
    total: number
}

/** Filters of the list: the count, search, news language, source, order and page size, then the active filters and Reset. */
export function NewsFiltersCard({ filters, total }: NewsFiltersCardProps) {
    const { t } = useTranslation("news")
    const feeds = NEWS_FEEDS[filters.language]
    const sourceName = feeds.find((feed) => feed.id === filters.source)?.name ?? ""
    const search = filters.search.trim()

    const chips: FilterChipData[] = [
        ...(search ? [{ key: "search", label: `“${search}”`, remove: () => filters.setSearch("") }] : []),
        ...(filters.followsSite ? [] : [{
            key: "language",
            label: t(languageLabelKey(filters.language), { ns: "common" }),
            icon: <Flag name={languageFlag(filters.language)} className="h-auto w-4 shrink-0 rounded-[2px]" />,
            remove: () => filters.setLanguage(null),
        }]),
        ...(filters.source !== ALL_SOURCES && sourceName
            ? [{ key: "source", label: sourceName, icon: <SourceIcon id={filters.source} className="size-3.5" />, remove: () => filters.setSource(ALL_SOURCES) }]
            : []),
        ...(filters.sort !== DEFAULT_NEWS_SORT ? [{ key: "sort", label: t(`sort_${filters.sort}`), remove: () => filters.setSort(DEFAULT_NEWS_SORT) }] : []),
    ]

    return (
        <CollapsibleSideCard title={t("filters_title")} label={t("filters_title")}>
            <p role="status" className="text-sm font-medium">{t("articles_count", { total })}</p>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="news-search" className="text-sm font-medium">{t("search_label")}</label>
                <div className="relative">
                    <RiSearchLine className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                    <Input
                        id="news-search"
                        type="search"
                        value={filters.search}
                        maxLength={MAX_SEARCH_LENGTH}
                        placeholder={t("search_placeholder")}
                        onChange={(event) => filters.setSearch(event.target.value)}
                        className="ps-9"
                    />
                </div>
            </div>

            {/* the same picker, with flags, as the articles, quotes and languages apps */}
            <div className="flex flex-col gap-1.5">
                <label htmlFor="news-language" className="text-sm font-medium">{t("language_label")}</label>
                <LanguageSelect id="news-language" value={filters.language} onChange={(value) => filters.setLanguage(value as NewsLanguageT)} />
            </div>

            <OptionSelect
                id="news-source"
                label={t("source_label")}
                value={filters.source}
                onChange={filters.setSource}
                options={[
                    // an icon too, so the names of the list line up
                    { value: ALL_SOURCES, label: t("all_sources"), icon: <RiNewspaperLine className="size-4 shrink-0 opacity-70" aria-hidden /> },
                    ...feeds.map((feed) => ({ value: feed.id, label: feed.name, icon: <SourceIcon id={feed.id} /> })),
                ]}
            />

            <OptionSelect
                id="news-sort"
                label={t("sort_label")}
                value={filters.sort}
                onChange={(value) => filters.setSort(value as NewsSortT)}
                options={NEWS_SORTS.map((sort) => ({ value: sort, label: t(`sort_${sort}`) }))}
            />

            <OptionSelect
                id="news-page-size"
                label={t("per_page_label")}
                value={String(filters.pageSize)}
                onChange={(value) => filters.setPageSize(Number(value) as NewsPageSizeT)}
                options={NEWS_PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }))}
            />

            <FilterChips chips={chips} onReset={filters.reset} />
        </CollapsibleSideCard>
    )
}
