"use client"
import { useTranslation } from "react-i18next"
import { useSettingsStore } from "@/shared/store";

type Props = {
    completed_trackers_count: number
    trackers_included_in_progress_count: number
}

export function TrackersProgressBar({
    completed_trackers_count,
    trackers_included_in_progress_count,
}: Props) {
    const { t } = useTranslation()
    const isVisible = useSettingsStore((s) => s.settings).trackers.progressBarVisibility

    if (!isVisible) return null

    const progress: number = trackers_included_in_progress_count > 0
        ? Math.floor((completed_trackers_count / trackers_included_in_progress_count) * 100)
        : 0

    return (
        <div
            role="progressbar"
            aria-label={t("progress")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            title={`${t("progress")}: ${progress}%`}
            className="flex h-10 w-full cursor-progress select-none items-center overflow-hidden rounded-md border border-primary bg-card text-card-foreground"
        >
            <div
                className="flex h-full items-center justify-start bg-primary px-2 text-sm text-primary-foreground transition-[width]"
                style={{ width: `${progress}%` }}
            >
                {progress >= 10 && <>{progress}%</>}
            </div>
        </div>
    )
}
