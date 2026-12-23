"use client";

import { AppHeading } from "@/components/shared/app-heading";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
    MarkdownControlsCard,
    MarkdownDocumentsCard,
    MarkdownOutlineCard,
    MarkdownSettingsCard,
    MarkdownWorkspace,
    useMarkdownEditorStore,
    useMarkdownRefs,
} from "@/components/markdown-editor";
import { PathBar } from "@/components/shared/path-bar";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";

export default function MarkdownEditorPage() {
    const { t } = useTranslation("markdown-editor");
    const refs = useMarkdownRefs();
    const load = useMarkdownEditorStore((state) => state.load);

    // the saved documents and settings are in the browser: read after mounting, so server and client render the same
    useEffect(() => load(), [load]);

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="markdown">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <MarkdownControlsCard refs={refs} />
                    <MarkdownDocumentsCard />
                    <MarkdownOutlineCard refs={refs} />
                    <MarkdownSettingsCard />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <MarkdownWorkspace refs={refs} />
                </section>
            </SideLayout>
        </main>
    );
}
