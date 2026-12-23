"use client"
import Link from "next/link"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowLeftLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"

type Props = {
    title: string
    /** A line under the title (e.g. how many technologies). */
    subtitle?: string
    /** Links to the sibling pages (the other categories / fields). */
    children?: ReactNode
}

/** Collapsible title card of a category, field or technology page, with a link back to the whole catalogue. */
export function PageSideCard({ title, subtitle, children }: Props) {
    const { t } = useTranslation("technologies")

    return (
        <CollapsibleSideCard title={<span className="text-2xl font-bold tracking-tight">{title}</span>} label={title} headingAs="h1" className="gap-2">
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            <Link href={AppRoutes.technologies} className="inline-flex w-fit items-center gap-1 text-sm text-highlight hover:underline">
                <RiArrowLeftLine aria-hidden className="size-4 rtl:-scale-x-100" />
                {t("back_to_list")}
            </Link>
            {children}
        </CollapsibleSideCard>
    )
}
