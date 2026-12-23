"use client";
import { AppHeading } from "@/components/shared/app-heading";
import { useTranslation } from "react-i18next";
import { PathBar } from "@/components/shared/path-bar";
import { CollapsibleSideCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";
import {
    NumberGridBest,
    NumberGridBoard,
    NumberGridLevel,
    NumberGridResultDialog,
    NumberGridStatus,
} from "./number-grid-panels";
import { useNumberGrid } from "../hooks/use-number-grid";

/**
 * Number grid: a focus game played on the page, laid out like the other apps:
 * side column (title, time and progress, level, best times, how to play) | the grid.
 */
export default function NumberGridHome() {
    const { t } = useTranslation("number-grid");
    const game = useNumberGrid();

    return (
        <>
            <main className="flex flex-col gap-2.5">
                <PathBar />
                <SideLayout>
                    <SideColumn>
                        <SideCard className="gap-1">
                            <AppHeading icon="focus">{t("page_title")}</AppHeading>
                            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        </SideCard>

                        <NumberGridStatus game={game} />
                        <NumberGridLevel game={game} />
                        <NumberGridBest game={game} />

                        <CollapsibleSideCard title={t("how_to_play")} label={t("how_to_play")}>
                            <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm leading-relaxed text-muted-foreground">
                                <li>{t("rule_order")}</li>
                                <li>{t("rule_focus")}</li>
                                <li>{t("rule_penalty")}</li>
                                <li>{t("rule_two_way")}</li>
                            </ol>
                        </CollapsibleSideCard>
                    </SideColumn>

                    <section className="mx-auto flex w-full max-w-[900px] min-w-0 flex-col gap-3">
                        <NumberGridBoard game={game} />
                    </section>
                </SideLayout>
            </main>

            <NumberGridResultDialog game={game} />
        </>
    );
}
