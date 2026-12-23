"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useTranslation } from "react-i18next"
import { useTypingSpeedTest } from "@/components/typing-speed-test/hooks"
import { PathBar } from "@/components/shared/path-bar"
import {
    TypingDailyGoal,
    TypingSpeedTestArea,
    TypingSpeedTestHistory,
    TypingSpeedTestSettings,
} from "@/components/typing-speed-test"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

export default function TypingSpeedTestPage() {
    const { t } = useTranslation()
    const test = useTypingSpeedTest()

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />

            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="typing">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>

                    <TypingSpeedTestSettings test={test} />
                    <TypingDailyGoal test={test} />
                    <TypingSpeedTestHistory test={test} />
                </SideColumn>

                <section className="mx-auto flex w-full flex-col gap-3 min-w-0 w-full" style={{ maxWidth: test.settings.maxWidth }}>
                    <TypingSpeedTestArea test={test} />
                </section>
            </SideLayout>
        </main>
    )
}
