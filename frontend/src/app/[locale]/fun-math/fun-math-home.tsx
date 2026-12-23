'use client';
import { AppHeading } from "@/components/shared/app-heading";
import { useTranslation } from "react-i18next";
import { PathBar } from "@/components/shared/path-bar";
import { CollapsibleSideCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";
import {
    FunMathBoardCard,
    FunMathControls,
    FunMathLevel,
    FunMathLog,
    FunMathResultDialog,
    FunMathStatus,
} from "./fun-math-panels";
import { useFunMath } from "./use-fun-math";

/**
 * FunMath, played on the page (it is turn-based, so it needs no full screen), laid out like the other apps:
 * side column (title, game status and record, game log, level, how to play) | the board and the equation.
 */
export default function FunMathHome() {
    const { t } = useTranslation("funmath");
    const game = useFunMath();

    return (
        <>
            <main className="flex flex-col gap-2.5">
                <PathBar />
                <SideLayout>
                    <SideColumn>
                        <SideCard className="gap-1">
                            <AppHeading icon="math-game">{t("page_title")}</AppHeading>
                            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        </SideCard>

                        <FunMathStatus game={game} />
                        <FunMathLog game={game} />

                        <FunMathLevel game={game} />

                        <CollapsibleSideCard title={t("how_to_play")} label={t("how_to_play")}>
                            <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm leading-relaxed text-muted-foreground">
                                <li>{t("rule_race")}</li>
                                <li>{t("rule_equation")}</li>
                                <li>{t("rule_holes")}</li>
                                <li>{t("rule_ladders")}</li>
                                <li>{t("rule_land")}</li>
                            </ol>
                        </CollapsibleSideCard>
                    </SideColumn>

                    <section className="mx-auto flex w-full max-w-[900px] min-w-0 flex-col gap-3">
                        <FunMathBoardCard game={game} />
                        <FunMathControls game={game} />
                    </section>
                </SideLayout>
            </main>

            <FunMathResultDialog game={game} />
        </>
    );
}
