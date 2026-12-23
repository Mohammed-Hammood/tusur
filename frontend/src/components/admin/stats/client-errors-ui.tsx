"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { RiBugLine, RiDeleteBinLine } from "react-icons/ri"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { DateTimeElement } from "@/components/shared/elements"
import { Pagination } from "@/components/shared/pagination"
import { Button, Card, Skeleton } from "@/components/shared/shadcn-ui"
import { Endpoints } from "@/shared/constants"
import { deleteClientErrors, fetchClientErrors, type ClientErrorGroupT } from "../queries/visitors-api"
import { PeriodPicker, type PeriodT } from "./visit-stats-ui"

const LIMIT = 10
/** The start of the query keys of this card: deleting refreshes every page and period. */
const ERRORS_URL = Endpoints.adminClientErrorsDelete("")

/** One error message: its counts, and the place and stack of its latest occurrence. */
function ErrorGroup({ error, onDelete, busy }: { error: ClientErrorGroupT; onDelete: () => void; busy: boolean }) {
    const { t } = useTranslation()
    const place = [error.source, error.line, error.column].filter(part => part !== null && part !== "").join(":")
    return (
        <li className="flex flex-col gap-1 rounded-md border p-3 text-sm">
            <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 wrap-break-word font-medium" dir="ltr">{error.message}</p>
                <Button type="button" variant="ghost" size="sm" className="shrink-0 gap-1.5" disabled={busy} onClick={onDelete}>
                    <RiDeleteBinLine aria-hidden /> {t("errors_fixed")}
                </Button>
            </div>
            <p className="text-xs text-muted-foreground">
                {t("errors_times", { count: error.count })} · {t("errors_visitors", { count: error.visitors })}
            </p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-xs">
                <dt className="text-muted-foreground">{t("errors_last_seen")}</dt>
                <dd><DateTimeElement datetimeString={error.last_seen} /></dd>
                <dt className="text-muted-foreground">{t("errors_first_seen")}</dt>
                <dd><DateTimeElement datetimeString={error.first_seen} /></dd>
                {error.path && <><dt className="text-muted-foreground">{t("path")}</dt><dd dir="ltr" className="wrap-break-word">{error.path}</dd></>}
                {place && <><dt className="text-muted-foreground">{t("errors_source")}</dt><dd dir="ltr" className="wrap-break-word">{place}</dd></>}
                {(error.browser || error.os) && (
                    <><dt className="text-muted-foreground">{t("browser")}</dt><dd>{[error.browser, error.os].filter(Boolean).join(" · ")}</dd></>
                )}
            </dl>
            {error.stack && (
                <details>
                    <summary className="cursor-pointer select-none text-xs text-muted-foreground">{t("errors_stack")}</summary>
                    <pre className="mt-1 max-h-60 overflow-auto rounded bg-muted p-2 text-xs" dir="ltr">{error.stack}</pre>
                </details>
            )}
        </li>
    )
}

/**
 * The JavaScript errors of the visitors' browsers (admins), one row per message, the most recent first. "Fixed"
 * deletes the errors of a message, "Clear all" every error. Texts live in admin.json.
 */
export function ClientErrors() {
    const { t } = useTranslation()
    const { token, isAdmin } = useAuth()
    const handleError = useApiErrorHandler()
    const queryClient = useQueryClient()
    const [days, setDays] = useState<PeriodT>(30)
    const [page, setPage] = useState(1)
    const [busy, setBusy] = useState(false)
    const url = Endpoints.adminClientErrors({ days, page, limit: LIMIT })
    const { data, isLoading } = useQuery({
        queryKey: [url],
        queryFn: (ctx) => fetchClientErrors({ ...ctx, token }),
        enabled: isAdmin,
    })

    const remove = async (message: string) => {
        if (!message && !window.confirm(t("errors_clear_confirm"))) return
        setBusy(true)
        try {
            await deleteClientErrors(message, token)
            setPage(1)
            await queryClient.invalidateQueries({
                predicate: query => typeof query.queryKey[0] === "string" && query.queryKey[0].startsWith(ERRORS_URL),
            })
        } catch (error) {
            handleError(error)
        } finally {
            setBusy(false)
        }
    }

    const changeDays = (value: PeriodT) => {
        setDays(value)
        setPage(1)
    }

    return (
        <Card className="flex flex-col gap-4 bg-card p-4 text-card-foreground">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <RiBugLine aria-hidden /> {t("errors_title")}
                    {!!data?.count && <span className="text-sm font-normal text-muted-foreground">({data.count})</span>}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                    {!!data?.count && (
                        <Button type="button" variant="destructive" size="sm" disabled={busy} onClick={() => remove("")}>
                            {t("errors_clear_all")}
                        </Button>
                    )}
                    <PeriodPicker days={days} setDays={changeDays} />
                </div>
            </div>

            {isLoading || !data
                ? <Skeleton className="h-24 w-full" aria-busy />
                : data.items.length === 0
                    ? <p className="text-sm text-muted-foreground">{t("errors_none")}</p>
                    : <>
                        <ul className="flex flex-col gap-2">
                            {data.items.map(error => (
                                <ErrorGroup key={error.message} error={error} busy={busy} onDelete={() => remove(error.message)} />
                            ))}
                        </ul>
                        {data.count > LIMIT && (
                            <Pagination page={page} limit={LIMIT} totalCount={data.count} setPage={setPage} disabled={busy} />
                        )}
                    </>}
        </Card>
    )
}
