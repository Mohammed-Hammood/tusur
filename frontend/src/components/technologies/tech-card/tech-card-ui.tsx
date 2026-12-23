"use client"
import Link from "next/link"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCodeSSlashLine, RiExternalLinkLine, RiImageLine, RiShareLine } from "react-icons/ri"
import { ShareImageModal, SocialShareModal } from "@/components/shared/modals"
import { Badge, Button } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import type { ShareImageContentT } from "@/shared/lib/share-image"
import { localizedPath } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"
import { HIGHLIGHT_BADGE_CLASS } from "@/shared/constants/badges"
import { REPOSITORY_PLATFORM_NAMES, TECHNOLOGY_ERAS } from "../constants"
import { categoriesOf } from "../lib/categories"
import { pricingOf } from "../lib/filter-technologies"
import { technologyById } from "../lib/technologies-data"
import type { Technology } from "../types"
import { COUNTRY_FLAGS, PLATFORM_ICONS } from "../lib/filter-icons"
import { licenseFamiliesOf } from "../lib/licenses"
import type { TechnologyPlatform } from "../types"
import { RatingBadge } from "../rating/rating-ui"
import { FilterBadge } from "./filter-badge-ui"
import { TechLogo } from "./tech-logo-ui"

/** The catalogue item of each platform; the web has none, so its badge filters the catalogue to the web. */
const PLATFORM_PAGES: Record<TechnologyPlatform, string | null> = {
    web: null,
    windows: "windows",
    macos: "macos",
    linux: "linux",
    android: "android",
    ios: "ios",
}


/** Maintenance and deprecated in amber, discontinued in red. */
const STATUS_BADGE_CLASSES = {
    maintenance: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    deprecated: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    discontinued: "border-destructive/40 bg-destructive/10 text-destructive",
} as const

/** One technology: its logo, categories, year, what it does, what it is used for, its code and its website. */
export function TechCard({ technology }: { technology: Technology }) {
    const { t, i18n } = useTranslation("technologies")
    const maker = technology.maker ? technologyById(technology.maker) : undefined
    const pricing = pricingOf(technology)
    const country = technology.country
    // the era of the filter that holds its year ("2010–2019")
    const era = TECHNOLOGY_ERAS.find((item) => technology.year >= (item.min ?? -Infinity) && technology.year <= (item.max ?? Infinity))
    // a badge links to the first family of its license ("MIT OR Apache-2.0" → MIT)
    const licenseFamily = licenseFamiliesOf(technology.license)[0]
    const Flag = country ? COUNTRY_FLAGS[country] : undefined
    const [isImageOpen, setImageOpen] = useState(false)
    const [isShareOpen, setShareOpen] = useState(false)
    const pagePath = localizedPath(i18n.language, AppRoutes.technology(technology.id))
    /** The hover text of a badge: what it is, then its value ("Origin: United States"). */
    const badgeTitle = (labelKey: string, value: string) => t("badge_title", { label: t(labelKey), value })

    /** The shared image, like the quote cards': what it is, what it is used for, and its name, category and year. */
    const imageContent = (): ShareImageContentT => ({
        brand: `${t("technologies_app_title", { ns: "apps" })} · ${t("site_title", { ns: "common" })}`,
        main: { text: t(`tech_${technology.id}_what`), language: i18n.language },
        secondary: { text: `${t("used_for")}: ${t(`tech_${technology.id}_used_for`)}`, language: i18n.language },
        interfaceRtl: i18n.dir() === "rtl",
        source: [technology.name, t(`category_${technology.category}`), technology.year].join(" · "),
        link: `${window.location.host}${pagePath}`,
    })

    return (
        <article className="flex h-full flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <header className="flex items-center gap-3">
                <TechLogo logo={technology.logo} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold leading-tight">
                            <Link href={AppRoutes.technology(technology.id)} className="hover:text-highlight hover:underline">
                                {technology.name}
                            </Link>
                        </h3>
                        <RatingBadge technologyId={technology.id} />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {categoriesOf(technology).map((id) => (
                            <Link key={id} href={AppRoutes.technologies_category(id)} className="rounded-full">
                                <Badge variant="outline" title={badgeTitle("category_label", t(`category_${id}`))} className={cn(HIGHLIGHT_BADGE_CLASS, "hover:bg-highlight/20")}>{t(`category_${id}`)}</Badge>
                            </Link>
                        ))}
                        {era ? (
                            <FilterBadge query={`?era=${era.id}`} title={`${t("year_title")} · ${badgeTitle("era_label", t(`era_${era.id}`))}`}>
                                {t("created_in", { year: technology.year })}
                            </FilterBadge>
                        ) : (
                            <Badge variant="outline" title={t("year_title")}>{t("created_in", { year: technology.year })}</Badge>
                        )}
                        {country && Flag && (
                            <FilterBadge query={`?country=${country}`} title={badgeTitle("country_label", t(`country_${country}`))} className="gap-1.5">
                                <Flag aria-hidden className="h-2.5 w-3.5 rounded-[1px] ring-1 ring-border" />
                                {t(`country_${country}`)}
                            </FilterBadge>
                        )}
                        {licenseFamily && (
                            <FilterBadge query={`?license_type=${licenseFamily}`} title={badgeTitle("license_label", `${technology.license} (${t(`license_${licenseFamily}`)})`)}>
                                {technology.license}
                            </FilterBadge>
                        )}
                        {pricing && (
                            <FilterBadge query={`?pricing=${pricing}`} title={badgeTitle("pricing_label", t(`pricing_${pricing}`))}>
                                {t(`pricing_${pricing}`)}
                            </FilterBadge>
                        )}
                        {technology.status && (
                            <FilterBadge
                                query={`?status=${technology.status}`}
                                title={badgeTitle("status_label", t(`status_${technology.status}`))}
                                className={cn(STATUS_BADGE_CLASSES[technology.status], "hover:brightness-110")}
                            >
                                {technology.endYear ? t("status_since", { status: t(`status_${technology.status}`), year: technology.endYear }) : t(`status_${technology.status}`)}
                            </FilterBadge>
                        )}
                        {/* typing and execution only exist for languages: the filter needs the category too */}
                        {technology.typing && (
                            <FilterBadge query={`?category=language&typing=${technology.typing}`} title={badgeTitle("typing_label", t(`typing_${technology.typing}`))}>
                                {t(`typing_${technology.typing}`)}
                            </FilterBadge>
                        )}
                        {technology.execution && (
                            <FilterBadge query={`?category=language&runs=${technology.execution}`} title={badgeTitle("execution_label", t(`execution_${technology.execution}`))}>
                                {t(`execution_${technology.execution}`)}
                            </FilterBadge>
                        )}
                    </div>
                </div>
            </header>

            {(maker || technology.platforms) && (
                <dl className="flex flex-col gap-1 text-sm">
                    {maker && (
                        <div className="flex flex-wrap gap-1">
                            <dt className="text-muted-foreground">{t("made_by")}:</dt>
                            <dd>
                                <Link href={AppRoutes.technology(maker.id)} title={t(`tech_${maker.id}_what`)} className="inline-flex items-center gap-1.5 font-medium text-highlight hover:underline">
                                    <TechLogo logo={maker.logo} size="xs" />
                                    {maker.name}
                                </Link>
                            </dd>
                        </div>
                    )}
                    {technology.platforms && (
                        <div className="flex flex-wrap items-center gap-1">
                            <dt className="text-muted-foreground">{t("platform_label")}:</dt>
                            {technology.platforms.map((platform) => {
                                const Icon = PLATFORM_ICONS[platform]
                                const page = PLATFORM_PAGES[platform]
                                return (
                                    <dd key={platform}>
                                        {page ? (
                                            <Link href={AppRoutes.technology(page)} title={badgeTitle("platform_label", t(`platform_${platform}`))} className="rounded-full">
                                                <Badge variant="secondary" className="gap-1 hover:bg-highlight/15 hover:text-highlight">
                                                    <Icon aria-hidden className="size-3.5" />
                                                    {t(`platform_${platform}`)}
                                                </Badge>
                                            </Link>
                                        ) : (
                                            <FilterBadge query={`?platform=${platform}`} title={badgeTitle("platform_label", t(`platform_${platform}`))} variant="secondary" className="gap-1 hover:bg-highlight/15">
                                                <Icon aria-hidden className="size-3.5" />
                                                {t(`platform_${platform}`)}
                                            </FilterBadge>
                                        )}
                                    </dd>
                                )
                            })}
                        </div>
                    )}
                </dl>
            )}

            <section className="flex flex-col gap-0.5 text-sm">
                <h4 className="font-semibold text-highlight">{t("what_it_does")}</h4>
                <p className="text-start">{t(`tech_${technology.id}_what`)}</p>
            </section>
            <section className="flex flex-col gap-0.5 text-sm">
                <h4 className="font-semibold text-highlight">{t("used_for")}</h4>
                <p className="text-start">{t(`tech_${technology.id}_used_for`)}</p>
            </section>

            {technology.repositories && technology.repositories.length > 0 && (
                <section className="flex flex-col gap-1 text-sm">
                    <h4 className="font-semibold text-highlight">{t("repositories")}</h4>
                    <ul className="flex flex-wrap gap-1.5">
                        {technology.repositories.map((repository) => (
                            <li key={repository.url}>
                                <a
                                    href={repository.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-xs hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <RiCodeSSlashLine className="size-3" aria-hidden />
                                    {REPOSITORY_PLATFORM_NAMES[repository.platform]}
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                <a href={technology.website} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 text-sm text-highlight hover:underline">
                    {t("visit_website")}
                    <RiExternalLinkLine className="size-3.5" aria-hidden />
                </a>
                <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => setShareOpen(true)} aria-label={t("share_link")} title={t("share_link")}>
                        <RiShareLine className="size-4" aria-hidden />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setImageOpen(true)}
                        aria-label={t("share_image", { ns: "common" })}
                        title={t("share_image", { ns: "common" })}
                    >
                        <RiImageLine className="size-4" aria-hidden />
                    </Button>
                </div>
            </div>

            <SocialShareModal open={isShareOpen} onClose={() => setShareOpen(false)} item={{ title: technology.name, path: pagePath }} />

            {isImageOpen && (
                <ShareImageModal
                    open
                    onClose={() => setImageOpen(false)}
                    content={imageContent()}
                    shareTitle={technology.name}
                    fileName={`technology-${technology.id}`}
                    url={`${window.location.origin}${pagePath}`}
                />
            )}
        </article>
    )
}
