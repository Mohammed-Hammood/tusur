"use client"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { timeZoneLabel } from "@/shared/lib/time-zone"
import { RiComputerLine, RiDeleteBinLine, RiRobot2Line, RiSmartphoneLine, RiTabletLine } from "react-icons/ri"
import type { IconType } from "react-icons"
import { countryFlag, countryName } from "../lib"
import { DateTimeElement } from "@/components/shared/elements"
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/shared/shadcn-ui"
import type { AdminVisitorT } from "../queries/visitors-api";

type Props = {
    visitor: AdminVisitorT;
    setDeleteModal: (value: AdminVisitorT | null) => void;
}

/** One "title - value" line. */
function Row({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="grid grid-cols-[minmax(96px,35%)_minmax(0,1fr)] gap-x-3 border-b py-1.5 text-sm last:border-b-0">
            <dt className="text-muted-foreground">{title}</dt>
            <dd className="wrap-break-word">{children}</dd>
        </div>
    )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-1">
            <h3 className="text-sm font-medium">{title}</h3>
            <dl className="rounded-md border px-3">{children}</dl>
        </section>
    )
}

const DEVICE_ICONS: Record<string, IconType> = {
    desktop: RiComputerLine,
    mobile: RiSmartphoneLine,
    tablet: RiTabletLine,
    bot: RiRobot2Line,
}

/** Card of one visitor in the list of the admin page. */
export function VisitorCard({ visitor, setDeleteModal }: Props) {
    const { t, i18n } = useTranslation()
    const { user, insights, last_visit: lastVisit } = visitor
    // "Baghdad, Baghdad, Iraq" without repeats or empty parts
    const place = [insights.city, insights.region, countryName(insights.country, i18n.language)]
        .filter((part, index, parts) => part && parts.indexOf(part) === index)
        .join(", ")
    const DeviceIcon = DEVICE_ICONS[insights.device]
    const device = [insights.device && t(`device_${insights.device}`), insights.browser, insights.os].filter(Boolean).join(" · ")
    const timeZone = insights.timezone
    // the account's name, else its email, else "Anonymous"
    const title = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || visitor.user_email || t("is_anonymous")
    const viewport = lastVisit?.viewport_width && lastVisit.viewport_height
        ? `${lastVisit.viewport_width} × ${lastVisit.viewport_height}`
        : ""

    return (
        <Card className="flex flex-col overflow-hidden bg-card transition-shadow hover:shadow-md text-card-foreground">
            <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 p-4 pb-2">
                <CardTitle className="min-w-0 wrap-break-word text-lg leading-snug">{title}</CardTitle>
                <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="shrink-0 gap-2"
                    onClick={() => setDeleteModal(visitor)}
                >
                    <RiDeleteBinLine aria-hidden /> {t("delete")}
                </Button>
            </CardHeader>

            <CardContent className="flex flex-col gap-3 px-4 pb-4">
                <dl>
                    <Row title={t("visitor_id")}><span className="text-green-600" dir="ltr">{visitor.uuid}</span></Row>
                    <Row title={t("visits")}>{visitor.visits}</Row>
                    {visitor.user_email && <Row title={t("email")}><span dir="ltr">{visitor.user_email}</span></Row>}
                    <Row title={t("first_visit")}><DateTimeElement datetimeString={visitor.timestamp} /></Row>
                    <Row title={t("last_visit")}><DateTimeElement datetimeString={visitor.update} /></Row>
                    {place && (
                        <Row title={t("place")}>
                            <span className="inline-flex items-center gap-1.5">
                                {countryFlag(insights.country) && <span aria-hidden>{countryFlag(insights.country)}</span>}
                                {place}
                            </span>
                        </Row>
                    )}
                    {device && (
                        <Row title={t("device")}>
                            <span className="inline-flex items-center gap-1.5">
                                {DeviceIcon && <DeviceIcon aria-hidden className="shrink-0" />}
                                {device}
                            </span>
                        </Row>
                    )}
                    {insights.language && <Row title={t("language")}><span dir="ltr">{insights.language}</span></Row>}
                    {timeZone && (
                        <Row title={t("timezone")}><span className="text-green-600" title={timeZone}>{timeZoneLabel(timeZone, t, i18n.language)}</span></Row>
                    )}
                </dl>

                <details className="group rounded-md border">
                    <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium">
                        {t("details")}
                    </summary>

                    <div className="flex flex-col gap-4 border-t p-3">
                        {lastVisit && (
                            <Section title={t("last_visit")}>
                                <Row title={t("time")}><DateTimeElement datetimeString={lastVisit.started_at} /></Row>
                                {lastVisit.landing_page && <Row title={t("landing_page")}><span dir="ltr">{lastVisit.landing_page}</span></Row>}
                                <Row title={t("source")}>{lastVisit.source ? <span dir="ltr">{lastVisit.source}</span> : t("stats_direct")}</Row>
                                {viewport && <Row title={t("viewport")}><span dir="ltr">{viewport}</span></Row>}
                                {lastVisit.pointer && <Row title={t("pointer")}>{t(`pointer_${lastVisit.pointer}`)}</Row>}
                                {lastVisit.color_scheme && <Row title={t("color_scheme")}>{t(`color_scheme_${lastVisit.color_scheme}`)}</Row>}
                                {lastVisit.site_language && <Row title={t("site_language")}><span dir="ltr">{lastVisit.site_language}</span></Row>}
                                {lastVisit.browser_language && <Row title={t("browser_language")}><span dir="ltr">{lastVisit.browser_language}</span></Row>}
                            </Section>
                        )}

                        {visitor.user_agent && (
                            <Section title={t("browser")}>
                                <Row title={t("useragent")}><span dir="ltr">{visitor.user_agent}</span></Row>
                            </Section>
                        )}

                        {visitor.visited_pages.length > 0 && (
                            <section className="flex flex-col gap-2">
                                <h3 className="text-sm font-medium">{t("visited_pages")} ({visitor.visited_pages.length})</h3>
                                {visitor.visited_pages.map((item, index) => (
                                    <dl key={index} className="rounded-md border px-3">
                                        <Row title={t("path")}>{item.path}</Row>
                                        <Row title={t("visited_times")}>{item.times}</Row>
                                        <Row title={t("first_visit_at")}><DateTimeElement datetimeString={item.first_time_visited_at} /></Row>
                                        <Row title={t("last_visit_at")}><DateTimeElement datetimeString={item.last_time_visited_at} /></Row>
                                    </dl>
                                ))}
                            </section>
                        )}

                        {user && (
                            <Section title={t("name")}>
                                <Row title={t("name")}>{user.first_name} {user.last_name}</Row>
                                <Row title={t("email")}>{user.email}</Row>
                            </Section>
                        )}
                    </div>
                </details>
            </CardContent>
        </Card>
    )
}
