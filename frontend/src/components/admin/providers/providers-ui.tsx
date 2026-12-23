"use client"
import { useState } from "react"
import Link from "next/link"
import type { TFunction } from "i18next"
import { useTranslation } from "react-i18next"
import { RiExternalLinkLine, RiPlugLine } from "react-icons/ri"
import type { NewsSourceStatusT } from "@/shared/types/news"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { useNewsFeedStatuses } from "../queries/news-feeds-query"
import { PROVIDER_GROUPS, type ProviderGroupT, type ProviderT } from "./providers-data"
import { DEFAULT_PROVIDERS_FILTERS, ProvidersFilters } from "./providers-filters-ui"

/** "dashboard.render.com" from "https://dashboard.render.com/...". */
const host = (url: string) => new URL(url).host.replace(/^www\./, "")

/** What the service does: `providers.<id>` in admin.json, or its own summary key. */
const summaryOf = (provider: ProviderT, t: TFunction<"admin">) =>
    provider.summary ? t(provider.summary.key, provider.summary.values) : t(`providers.${provider.id}`)

/** Theme tokens only, so the badges follow the colors of the settings. */
const STATUS_CLASS = {
    ok: "bg-highlight/10 text-highlight",
    stale: "bg-secondary text-secondary-foreground",
    down: "bg-destructive/15 text-destructive",
} as const

/** Whether a news feed answers: ok, down but its last articles are still shown (stale), or down. */
function FeedStatusBadge({ status, loading }: { status?: NewsSourceStatusT; loading: boolean }) {
    const { t } = useTranslation("admin")
    if (!status) return loading ? <span className="text-xs opacity-70">{t("providers_status_loading")}</span> : null
    const kind = status.ok ? "ok" : status.stale ? "stale" : "down"
    return (
        <span className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[kind]}`}>
            {t(`providers_status_${kind}`, { count: status.count })}
        </span>
    )
}

function ProviderCard({ provider, group, status, statusLoading }: { provider: ProviderT; group: ProviderGroupT; status?: NewsSourceStatusT; statusLoading: boolean }) {
    const { t } = useTranslation("admin")
    const Logo = provider.icon ?? group.icon
    const CategoryIcon = group.icon
    return (
        <li className="flex gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-secondary-foreground">
                <Logo className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <a
                    href={provider.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-fit items-center gap-1.5 font-semibold hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                    {provider.name}
                    <RiExternalLinkLine aria-hidden className="size-4 shrink-0 opacity-70" />
                    <span className="sr-only">({t("providers_new_tab")})</span>
                </a>
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                    <CategoryIcon aria-hidden className="size-3.5 shrink-0" />
                    {t(`providers_group_${group.id}`)}
                </span>
                {provider.newsFeedId && <FeedStatusBadge status={status} loading={statusLoading} />}
                <p className="text-sm leading-relaxed">{summaryOf(provider, t)}</p>
                <span dir="ltr" className="mt-auto truncate text-xs opacity-70 rtl:text-end">{host(provider.url)}</span>
            </div>
        </li>
    )
}

const TOTAL = PROVIDER_GROUPS.reduce((sum, group) => sum + group.providers.length, 0)

/** Every outside service of the site, by category, with a search and a category filter. */
export function ProvidersList() {
    const { t } = useTranslation("admin")
    const [filters, setFilters] = useState(DEFAULT_PROVIDERS_FILTERS)
    const feeds = useNewsFeedStatuses()

    // every typed word must be in the name, the summary, the address or the category
    const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean)
    const found = PROVIDER_GROUPS.map(group => ({
        group,
        providers: group.providers.filter(provider => {
            const text = [provider.name, summaryOf(provider, t), host(provider.url), t(`providers_group_${group.id}`)].join(" ").toLowerCase()
            return words.every(word => text.includes(word))
        }),
    }))
    const counts = Object.fromEntries(found.map(({ group, providers }) => [group.id, providers.length]))
    const visible = found.filter(({ group, providers }) => providers.length > 0 && (!filters.category || filters.category === group.id))
    const shown = visible.reduce((sum, { providers }) => sum + providers.length, 0)

    return (
        <div className="flex flex-col gap-5">
            <ProvidersFilters filters={filters} onChange={setFilters} counts={counts} shown={shown} total={TOTAL} />
            {visible.map(({ group, providers }) => (
                <section key={group.id} aria-labelledby={`providers-${group.id}`} className="flex flex-col gap-2">
                    <h2 id={`providers-${group.id}`} className="flex items-center gap-2 text-lg font-semibold">
                        <group.icon aria-hidden className="size-5 shrink-0" />
                        {t(`providers_group_${group.id}`)}
                    </h2>
                    <ul className="grid gap-3 sm:grid-cols-2">
                        {providers.map(provider => (
                            <ProviderCard
                                key={provider.id}
                                provider={provider}
                                group={group}
                                status={provider.newsFeedId ? feeds.statuses[provider.newsFeedId] : undefined}
                                statusLoading={feeds.isLoading}
                            />
                        ))}
                    </ul>
                </section>
            ))}
            {shown === 0 && (
                <p className="rounded-lg border border-border bg-card p-6 text-center text-sm text-card-foreground">{t("providers_empty")}</p>
            )}
        </div>
    )
}

/** Side card of the admin page: the way to the providers page. */
export function ProvidersLinkCard() {
    const { t } = useTranslation("admin")
    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiPlugLine aria-hidden className="size-5" />{t("providers_title")}</span>} label={t("providers_title")}>
            <p className="text-sm">{t("providers_card_text")}</p>
            <Button asChild variant="secondary">
                <Link href={AppRoutes.admin_providers}>{t("providers_open")}</Link>
            </Button>
        </CollapsibleSideCard>
    )
}
