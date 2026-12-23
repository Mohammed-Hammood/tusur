"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCrosshair2Line, RiRestartLine, RiShareLine, RiTrophyLine } from "react-icons/ri"
import { Button, Card } from "@/components/shared/shadcn-ui"
import { SocialShareModal } from "@/components/shared/modals"
import { AppRoutes } from "@/shared/routes"
import { type TypingSpeedTestT } from "../hooks"
import { SAMPLE_SECONDS } from "../lib"
import { SpeedChart } from "../speed-chart"
import { WeakKeys } from "../weak-keys"

type Props = { test: TypingSpeedTestT }

/** The result of a finished test: speeds, the speed during the test, the missed keys and the best result. */
export function TypingSpeedTestResults({ test }: Props) {
    const { t } = useTranslation()
    const { wpm, raw, accuracy, correct, incorrect, samples, previousBest, practicing, weakKeys, settings } = test
    const [shareOpen, setShareOpen] = useState(false)
    const seconds = Math.round(test.elapsed)
    const shareTitle = t(settings.mode === "words" ? "share_text_words" : "share_text", {
        wpm, accuracy, language: t(`language_${settings.language}`), words: settings.words,
        time: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`,
    })
    const isRecord = !practicing && previousBest !== null && wpm > previousBest
    const isFirst = !practicing && previousBest === null

    const stats = [
        { key: "result_net_wpm", value: `${wpm}`, hint: "result_net_hint" },
        { key: "result_raw_wpm", value: `${raw}`, hint: "result_raw_hint" },
        { key: "stat_accuracy", value: `${accuracy}%` },
        { key: "stat_errors", value: `${incorrect}` },
        settings.mode === "words"
            ? { key: "stat_time_spent", value: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` }
            : { key: "result_characters", value: `${correct}/${correct + incorrect}` },
    ]

    return (
        <Card className="flex flex-col gap-5 bg-card p-5 text-card-foreground sm:p-6">
            <div className="flex flex-col items-center gap-1 text-center">
                <h2 className="text-lg font-semibold text-muted-foreground">{t(practicing ? "practice_result_title" : "result_title")}</h2>
                <p className="text-5xl font-bold tabular-nums" dir="ltr">{wpm} <span className="text-xl font-semibold text-muted-foreground">{t("wpm")}</span></p>
                {isRecord ? (
                    <p className="flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-sm font-semibold text-amber-700 dark:text-amber-300">
                        <RiTrophyLine aria-hidden /> {t("result_new_record", { previous: previousBest })}
                    </p>
                ) : isFirst ? (
                    <p className="text-sm text-muted-foreground">{t("result_first")}</p>
                ) : previousBest !== null && !practicing ? (
                    <p className="text-sm text-muted-foreground">{t("result_best", { wpm: previousBest })}</p>
                ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-solid border-border bg-border min-[560px]:grid-cols-5">
                {stats.map((stat) => (
                    <div key={stat.key} className="flex flex-col items-center gap-0.5 bg-card p-2.5" title={stat.hint ? t(stat.hint) : undefined}>
                        <dt className="text-xs text-muted-foreground">{t(stat.key)}</dt>
                        <dd className="text-lg font-semibold tabular-nums" dir="ltr">{stat.value}</dd>
                    </div>
                ))}
            </dl>

            {samples.length > 1 && (
                <section className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold">{t("chart_speed_title")}</h3>
                    <SpeedChart
                        label={t("chart_speed_title")}
                        pointHeader={t("chart_time")}
                        unit={t("wpm")}
                        points={samples.map((value, i) => ({ label: t("chart_seconds", { seconds: (i + 1) * SAMPLE_SECONDS }), value }))}
                    />
                </section>
            )}

            <section className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">{t("weak_keys_title")}</h3>
                {weakKeys.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("weak_keys_none")}</p>
                ) : (
                    <WeakKeys language={test.settings.language} misses={test.misses} weakKeys={weakKeys} />
                )}
            </section>

            <div className="flex flex-wrap justify-center gap-2">
                <Button className="gap-1.5" onClick={() => test.restart()}>
                    <RiRestartLine aria-hidden /> {t("start_again")}
                </Button>
                {weakKeys.length > 0 && (
                    <Button variant="outline" className="gap-1.5" onClick={test.startPractice}>
                        <RiCrosshair2Line aria-hidden /> {t("weak_keys_practice")}
                    </Button>
                )}
                {!practicing && (
                    <Button variant="outline" className="gap-1.5" onClick={() => setShareOpen(true)}>
                        <RiShareLine aria-hidden /> {t("share_result")}
                    </Button>
                )}
                {practicing && (
                    <Button variant="ghost" onClick={test.stopPractice}>{t("practice_exit")}</Button>
                )}
            </div>
            <SocialShareModal open={shareOpen} onClose={() => setShareOpen(false)} item={{ title: shareTitle, path: AppRoutes.typing_test }} />
        </Card>
    )
}
