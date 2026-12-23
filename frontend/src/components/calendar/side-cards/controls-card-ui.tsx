"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { CalendarCheck, CalendarSearch, Download } from "lucide-react"
import { Button } from "@/components/shared/shadcn-ui"
import { ControlPanelCard } from "@/components/shared/side-card"
import { useExportYear } from "../hooks"
import { GoToDateModal } from "../modals"
import { useCalendarViewStore } from "../store"

/** Back to today, open any date (Gregorian or Hijri), export the year. */
export function CalendarControlsCard() {
    const { t } = useTranslation("calendar")
    const ready = useCalendarViewStore((state) => state.ready)
    const goToToday = useCalendarViewStore((state) => state.goToToday)
    const exportYear = useExportYear()
    const [isGoToOpen, setGoToOpen] = useState(false)

    return (
        <ControlPanelCard>
            <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="gap-2" disabled={!ready} onClick={goToToday}><CalendarCheck className="size-4" aria-hidden />{t("action_today")}</Button>
                <Button type="button" variant="outline" className="gap-2" disabled={!ready} onClick={() => setGoToOpen(true)}><CalendarSearch className="size-4" aria-hidden />{t("action_go_to_date")}</Button>
                <Button type="button" variant="outline" className="gap-2" disabled={!ready} onClick={exportYear}><Download className="size-4" aria-hidden />{t("action_export")}</Button>
            </div>
            <GoToDateModal open={isGoToOpen} onClose={() => setGoToOpen(false)} />
        </ControlPanelCard>
    )
}
