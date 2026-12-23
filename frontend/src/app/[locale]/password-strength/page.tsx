"use client";

import { AppHeading } from "@/components/shared/app-heading";
import { useTranslation } from "react-i18next";
import { CheckHistory, PasswordChecker, PasswordStrengthSettingsPanel } from "@/components/password-strength";
import { PathBar } from "@/components/shared/path-bar";
import { CollapsibleSideCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";

export default function PasswordStrengthPage() {
    const { t } = useTranslation("password-strength");

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="password-strength">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        <p className="mt-2 text-xs text-muted-foreground">{t("privacy_note")}</p>
                    </SideCard>

                    <CollapsibleSideCard title={t("settings_title")} label={t("settings_title")}>
                        <PasswordStrengthSettingsPanel />
                    </CollapsibleSideCard>

                    <CollapsibleSideCard title={t("history_title")} label={t("history_title")}>
                        <CheckHistory />
                    </CollapsibleSideCard>
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <PasswordChecker />
                </section>
            </SideLayout>
        </main>
    );
}
