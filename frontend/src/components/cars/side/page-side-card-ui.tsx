"use client"
import Link from "next/link"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowLeftLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"

type Props = {
    title: string
    /** A mark before the title (a company's logo). */
    icon?: ReactNode
    /** What the page is about, under the title. */
    summary?: string
    /** Links and buttons under the summary. */
    children?: ReactNode
}

/** Collapsible title card of a car or company page, with a link back to the whole catalog. */
export function PageSideCard({ title, icon, summary, children }: Props) {
    const { t } = useTranslation("cars")

    return (
        <CollapsibleSideCard
            title={
                <span className="flex items-center gap-3 text-2xl font-bold tracking-tight">
                    {icon}
                    {title}
                </span>
            }
            label={title}
            headingAs="h1"
            className="gap-2"
        >
            {summary && <p className="text-sm text-muted-foreground">{summary}</p>}
            {children}
            <Link href={AppRoutes.cars} className="inline-flex w-fit items-center gap-1 text-sm text-highlight hover:underline">
                <RiArrowLeftLine aria-hidden className="size-4 rtl:-scale-x-100" />
                {t("back_to_list")}
            </Link>
        </CollapsibleSideCard>
    )
}
