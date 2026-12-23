"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { RiCameraLine, RiQrCodeLine } from "react-icons/ri";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui";
import { QrGenerator } from "../generator";
import { QrScanner } from "../scanner";
import { useQrStudioStore } from "../store/qr-studio-store";
import type { QrTab } from "../types";

/** The main panel of the page: "Create" and "Scan". */
export function QrWorkspace() {
    const { t, i18n } = useTranslation("qr-studio");
    const tab = useQrStudioStore((s) => s.tab);
    const setTab = useQrStudioStore((s) => s.setTab);
    const load = useQrStudioStore((s) => s.load);

    // the saved look is in the browser: read after mounting, so server and client render the same
    useEffect(() => load(), [load]);

    return (
        <Tabs dir={i18n.dir()} value={tab} onValueChange={(value) => setTab(value as QrTab)} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <TabsList className="grid w-full grid-cols-2 sm:w-80">
                <TabsTrigger value="create" className="gap-2"><RiQrCodeLine aria-hidden className="size-4" />{t("tab_create")}</TabsTrigger>
                <TabsTrigger value="scan" className="gap-2"><RiCameraLine aria-hidden className="size-4" />{t("tab_scan")}</TabsTrigger>
            </TabsList>
            <TabsContent value="create" className="mt-0">
                <QrGenerator />
            </TabsContent>
            <TabsContent value="scan" className="mt-0">
                <QrScanner />
            </TabsContent>
        </Tabs>
    );
}
