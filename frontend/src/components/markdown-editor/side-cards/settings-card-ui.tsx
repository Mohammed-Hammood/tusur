"use client"
import { useTranslation } from "react-i18next"
import { Label, Switch, Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import type { MarkdownEditorThemeT } from "../types"
import { useMarkdownEditorStore } from "../store"

const THEMES: MarkdownEditorThemeT[] = ["auto", "light", "dark"]

/** Sync scroll and the editor theme, saved on this device. */
export function MarkdownSettingsCard() {
    const { t } = useTranslation("markdown-editor")
    const syncScroll = useMarkdownEditorStore((state) => state.syncScroll)
    const theme = useMarkdownEditorStore((state) => state.theme)
    const { setSyncScroll, setTheme } = useMarkdownEditorStore.getState()

    return (
        <CollapsibleSideCard title={t("settings")} label={t("settings")}>
            <div className="flex items-center gap-2">
                <Switch id="md-sync-scroll" checked={syncScroll} onCheckedChange={setSyncScroll} />
                <Label htmlFor="md-sync-scroll">{t("sync_scroll")}</Label>
            </div>
            <div className="flex flex-col gap-2">
                <span className="text-sm font-medium" id="md-editor-theme">{t("editor_theme")}</span>
                <Tabs value={theme} onValueChange={(value) => setTheme(value as MarkdownEditorThemeT)}>
                    <TabsList aria-labelledby="md-editor-theme" className="grid w-full grid-cols-3">
                        {THEMES.map((value) => (
                            <TabsTrigger key={value} value={value}>{t(`theme_${value}`)}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                {theme === "auto" && <p className="text-xs text-muted-foreground">{t("theme_auto_hint")}</p>}
            </div>
        </CollapsibleSideCard>
    )
}
