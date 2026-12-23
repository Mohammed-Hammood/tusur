"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Minus, Moon, PanelLeft, PanelTop, Play, Plus, Sun } from "lucide-react"
import { useHtmlCompiler } from "@/components/html-compiler/hooks"
import { CODE_EDITOR_THEMES, CodeEditor, ResizableSplit } from "@/components/html-compiler"
import { PathBar } from "@/components/shared/path-bar"
import {
    Button,
    Card,
    Label,
    Skeleton,
    Switch,
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/shared/shadcn-ui"
import { HTML_COMPILER_SPLIT_MAX, HTML_COMPILER_SPLIT_MIN } from "@/components/html-compiler/constants";
import { cn } from "@/shared/lib";
import type { HtmlCompilerOrientationT } from "@/components/html-compiler/types";
import type { HtmlCompilerThemeT } from "@/shared/types";

export default function HTMLCompilerPage(): JSX.Element {
    const { t } = useTranslation()
    const compiler = useHtmlCompiler()
    const { ready, code, theme, fontSize, stacked, isNarrow } = compiler
    const colors = CODE_EDITOR_THEMES[theme]

    const stats = useMemo(
        () => t("stats", { lines: code.split("\n").length, chars: code.length }),
        [code, t],
    )

    const barClass = cn("flex h-9 flex-none items-center justify-between gap-2 border-b px-3 text-xs font-medium", colors.bar)

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "page_title", path: "" }]} />

            <header className="flex flex-col gap-1 rounded-sm bg-card p-3 text-card-foreground">
                <AppHeading icon="html">{t("page_title")}</AppHeading>
                <p className="text-sm text-muted-foreground">{t("page_description")}</p>
            </header>

            <Card className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-card p-2 text-card-foreground">
                <div className="flex items-center gap-3">
                    <Button
                        type="button"
                        onClick={compiler.run}
                        disabled={!ready}
                        title={t("run_hint")}
                        className="gap-2 bg-red-600 text-white hover:bg-red-600/90"
                    >
                        <Play className="h-4 w-4" aria-hidden />
                        {t("run")}
                    </Button>
                    <div className="flex items-center gap-2" title={t("instant_execution_hint")}>
                        <Switch
                            id="html-compiler-instant"
                            checked={compiler.instantRun}
                            onCheckedChange={compiler.setInstantRun}
                            disabled={!ready}
                        />
                        <Label htmlFor="html-compiler-instant" className="cursor-pointer">{t("instant_execution")}</Label>
                    </div>
                </div>

                <div className="ms-auto flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Tabs value={theme} onValueChange={value => compiler.setTheme(value as HtmlCompilerThemeT)}>
                        <TabsList aria-label={t("theme_label")} title={t("theme_label")}>
                            <TabsTrigger value="light" className="gap-1.5">
                                <Sun className="h-4 w-4" aria-hidden />
                                <span className="max-[500px]:sr-only">{t("theme_light")}</span>
                            </TabsTrigger>
                            <TabsTrigger value="dark" className="gap-1.5">
                                <Moon className="h-4 w-4" aria-hidden />
                                <span className="max-[500px]:sr-only">{t("theme_dark")}</span>
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    {/* on a narrow screen the panes are always stacked, so there is nothing to choose */}
                    {!isNarrow && (
                        <Tabs value={compiler.orientation} onValueChange={value => compiler.setOrientation(value as HtmlCompilerOrientationT)}>
                            <TabsList aria-label={t("layout_label")} title={t("layout_label")}>
                                <TabsTrigger value="desktop" className="gap-1.5">
                                    <PanelLeft className="h-4 w-4" aria-hidden />
                                    <span className="max-[1000px]:sr-only">{t("layout_side_by_side")}</span>
                                </TabsTrigger>
                                <TabsTrigger value="mobile" className="gap-1.5">
                                    <PanelTop className="h-4 w-4" aria-hidden />
                                    <span className="max-[1000px]:sr-only">{t("layout_stacked")}</span>
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                    )}

                    <div className="flex items-center gap-1" role="group" aria-label={t("font_size_label")}>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => compiler.setFontSize(fontSize - 1)}
                            disabled={!ready || !compiler.canDecreaseFont}
                            title={t("font_size_decrease")}
                            aria-label={t("font_size_decrease")}
                        >
                            <Minus className="h-4 w-4" aria-hidden />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">{fontSize}</span>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => compiler.setFontSize(fontSize + 1)}
                            disabled={!ready || !compiler.canIncreaseFont}
                            title={t("font_size_increase")}
                            aria-label={t("font_size_increase")}
                        >
                            <Plus className="h-4 w-4" aria-hidden />
                        </Button>
                    </div>
                </div>
            </Card>

            {ready ? (
                <Card className="h-[80vh] min-h-[460px] bg-card p-1.5 text-card-foreground">
                    <ResizableSplit
                        className="h-full"
                        direction={stacked ? "vertical" : "horizontal"}
                        ratio={compiler.splitRatio}
                        minRatio={HTML_COMPILER_SPLIT_MIN}
                        maxRatio={HTML_COMPILER_SPLIT_MAX}
                        onRatioChange={compiler.previewSplitRatio}
                        onRatioCommit={compiler.saveSplitRatio}
                        onReset={compiler.resetSplitRatio}
                        label={t("resize_label")}
                        hint={t("resize_hint")}
                        first={
                            <section className="flex h-full flex-col overflow-hidden rounded-md border">
                                <div className={barClass}>
                                    <span>{t("editor_title")} · HTML</span>
                                    <kbd className="rounded border px-1.5 py-0.5 text-[10px] opacity-70">Ctrl+Enter</kbd>
                                </div>
                                <CodeEditor
                                    className="flex-1"
                                    value={code}
                                    onChange={compiler.setCode}
                                    theme={theme}
                                    fontSize={fontSize}
                                    onRun={compiler.run}
                                    ariaLabel={t("editor_label")}
                                />
                                <div className={cn(barClass, "border-b-0 border-t font-normal")}>
                                    <span className="truncate">{stats}</span>
                                </div>
                            </section>
                        }
                        second={
                            <section className="flex h-full flex-col overflow-hidden rounded-md border">
                                <div className={barClass}>
                                    <span>{t("preview_title")}</span>
                                </div>
                                <iframe
                                    key={compiler.runKey}
                                    title={t("preview_frame_title")}
                                    srcDoc={compiler.runCode}
                                    // no allow-same-origin: the code of the visitor runs isolated from this site (and its saved data)
                                    sandbox="allow-scripts allow-modals allow-forms allow-popups allow-presentation"
                                    className="min-h-0 w-full flex-1 border-0 bg-card text-card-foreground"
                                />
                            </section>
                        }
                    />
                </Card>
            ) : (
                <Skeleton className="h-[80vh] min-h-[460px] w-full" />
            )}
        </main>
    )
}
