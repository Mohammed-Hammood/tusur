"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiSearchLine } from "react-icons/ri"
import { LanguageSelect, type ContentLanguageT } from "@/components/shared/language-select"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import { COURSE_LEVELS, COURSE_SOURCES, COURSES_LIMITS } from "../constants"
import { useCoursesFiltersStore } from "../store"
import type { CoursesFiltersT, CoursesSourceT } from "../types"

type Props = {
    filters: CoursesFiltersT
    /** How many courses match the filters (all pages). */
    coursesCount: number
    disabled?: boolean
}

const TRIGGER = "w-full border border-solid border-input"

/**
 * Filters of the course catalog: whose courses (the site's or LingQ's), the language to learn, the level, a search and the courses per page (state: useCoursesFiltersStore).
 * The search text is applied only by the Search button (or Enter), never while typing.
 */
export function CoursesFilters({ filters, coursesCount, disabled = false }: Props) {
    const { t, i18n } = useTranslation("languages")
    const [text, setText] = useState(filters.query)
    // keep the box in sync when the query is reset from outside (adjusted during render, no effect)
    const [appliedQuery, setAppliedQuery] = useState(filters.query)
    if (appliedQuery !== filters.query) {
        setAppliedQuery(filters.query)
        setText(filters.query)
    }

    const update = useCoursesFiltersStore((state) => state.updateFilters)
    const resetFilters = useCoursesFiltersStore((state) => state.resetFilters)

    return (
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
            <form
                role="search"
                className="flex flex-col gap-4"
                onSubmit={(e) => { e.preventDefault(); if (!disabled) update({ query: text.trim() }) }}
            >
                <div className="text-sm font-medium">{t("courses_count", { count: coursesCount })}</div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="course-source">{t("courses_source_label")}</Label>
                    <Select value={filters.source} onValueChange={(source) => update({ source: source as CoursesSourceT })}>
                        <SelectTrigger id="course-source" className={TRIGGER}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {COURSE_SOURCES.map((item) => <SelectItem key={item.value} value={item.value}>{t(item.key)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="language-learned">{t("language_label")}</Label>
                    <LanguageSelect
                        id="language-learned"
                        value={filters.language}
                        onChange={(language) => update({ language: language as ContentLanguageT })}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="course-level">{t("level_label")}</Label>
                    <Select value={String(filters.level)} onValueChange={(level) => update({ level: Number(level) })}>
                        <SelectTrigger id="course-level" className={TRIGGER}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="0">{t("level_all")}</SelectItem>
                            {COURSE_LEVELS.map((item) => <SelectItem key={item.value} value={String(item.value)}>{t(item.key)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="course-search">{t("search_label")}</Label>
                    <div className="relative">
                        <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                        <Input
                            id="course-search"
                            type="search"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder={t("search_placeholder")}
                            className="ps-8"
                            autoComplete="off"
                            maxLength={100}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="courses-limit">{t("per_page")}</Label>
                    <Select value={String(filters.limit)} onValueChange={(limit) => update({ limit: Number(limit) })}>
                        <SelectTrigger id="courses-limit" className={TRIGGER}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {COURSES_LIMITS.map((item) => <SelectItem key={item} value={String(item)}>{item}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex gap-2">
                    <Button type="submit" className="flex-1" disabled={disabled}>{t("search")}</Button>
                    <Button type="button" variant="secondary" onClick={() => { setText(""); resetFilters(i18n.language as LocaleT) }} disabled={disabled}>
                        {t("reset")}
                    </Button>
                </div>
            </form>
        </CollapsibleSideCard>
    )
}
