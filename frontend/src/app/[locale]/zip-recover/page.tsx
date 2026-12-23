"use client";

import { AppHeading } from "@/components/shared/app-heading";
import { useTranslation } from "react-i18next";
import {
    ArchiveContents,
    AttackSettings,
    RecoveryPanel,
    ZipDropzone,
    useAttackConfig,
    useZipCracker,
} from "@/components/zip-recover";
import { PathBar } from "@/components/shared/path-bar";
import { CollapsibleSideCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";

export default function ZipRecoverPage() {
    const { t } = useTranslation("zip-recover");
    const config = useAttackConfig();
    const {
        fileName,
        activeEntry,
        entries,
        selected,
        setSelected,
        errorKey,
        loadFile,
        running,
        progress,
        result,
        download,
        start,
        stop,
    } = useZipCracker();

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="zip-recover">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        <p className="mt-2 text-xs text-muted-foreground">{t("privacy_note")}</p>
                    </SideCard>

                    <CollapsibleSideCard title={t("attack_settings")} label={t("attack_settings")}>
                        <AttackSettings config={config} disabled={running} />
                    </CollapsibleSideCard>
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <ZipDropzone fileName={fileName} onFile={loadFile} />

                    {errorKey && (
                        <p className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
                            {t(errorKey)}
                        </p>
                    )}

                    <RecoveryPanel
                        entry={activeEntry}
                        running={running}
                        progress={progress}
                        result={result}
                        download={download}
                        canStart={config.canStart}
                        onStart={() => start(config.buildAttack())}
                        onStop={stop}
                    />

                    <ArchiveContents entries={entries} selected={selected} onSelect={setSelected} />
                </section>
            </SideLayout>
        </main>
    );
}
