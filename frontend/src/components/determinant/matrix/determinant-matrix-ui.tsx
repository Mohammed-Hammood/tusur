"use client"
import { useTranslation } from "react-i18next"
import { type DeterminantT } from "../hooks"
import { Card, Input, Skeleton } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";

type Props = { determinant: DeterminantT }

/** The matrix to type in, and the result under it. */
export function DeterminantMatrix({ determinant: d }: Props) {
    const { t } = useTranslation()
    const hasResult = d.result !== null

    return (
        <>
            <Card className="flex flex-col gap-3 bg-card p-3 text-card-foreground">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-medium">{t("matrix_title")}</h2>
                    <span className="rounded bg-black px-2 py-1 text-xs text-white" dir="ltr">
                        {t("matrix_size", { size: d.size })}
                    </span>
                </div>

                {d.ready ? (
                    <form onSubmit={e => { e.preventDefault(); d.calculate() }} noValidate>
                        <div
                            dir="ltr"
                            className="grid gap-1.5 sm:gap-2"
                            style={{ gridTemplateColumns: `repeat(${d.size}, minmax(0, 1fr))` }}
                            role="group"
                            aria-label={t("matrix_title")}
                        >
                            {d.values.map((value, index) => {
                                const bad = d.badCells.includes(index)
                                return (
                                    <Input
                                        key={`${d.size}-${index}`}
                                        type="text"
                                        inputMode="decimal"
                                        value={value}
                                        onChange={e => d.setCell(index, e.target.value)}
                                        aria-label={t("cell_label", { row: Math.floor(index / d.size) + 1, column: (index % d.size) + 1 })}
                                        aria-invalid={bad}
                                        placeholder="0"
                                        className={cn(
                                            "h-11 min-w-0 px-1 text-center font-mono sm:h-12 sm:text-base",
                                            bad && "outline-destructive focus-visible:ring-destructive"
                                        )}
                                    />
                                )
                            })}
                        </div>
                        {/* lets Enter inside a cell submit the form */}
                        <button type="submit" hidden aria-hidden tabIndex={-1} />
                    </form>
                ) : (
                    <Skeleton className="h-48 w-full" />
                )}
            </Card>

            <Card
                className={cn(
                    "flex min-h-14 flex-wrap items-center justify-center gap-2 bg-card p-3 text-center text-card-foreground",
                    d.error && "border-destructive"
                )}
                role="status"
                aria-live="polite"
            >
                {d.error ? (
                    <p className="text-sm font-medium text-destructive">{t(`error_${d.error}`)}</p>
                ) : hasResult ? (
                    <p className="flex flex-wrap items-baseline justify-center gap-2" dir="ltr">
                        <span className="text-sm text-muted-foreground">{t("result_label")} =</span>
                        <span className="break-all font-mono text-2xl font-bold">{d.result}</span>
                    </p>
                ) : (
                    <p className="text-sm text-muted-foreground">{t("result_hint")}</p>
                )}
            </Card>
        </>
    )
}
