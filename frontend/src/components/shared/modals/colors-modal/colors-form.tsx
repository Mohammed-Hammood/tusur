"use client";
import { useId, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { RiLayoutMasonryLine } from "react-icons/ri";
import { Button, Label, Slider, Switch, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui";
import { ColorSelect } from "@/components/shared/color-select";
import { cn, Visitor } from "@/shared/lib";
import { useSettingsStore } from "@/shared/store";

type LayoutKeyT = "header" | "body" | "sidebar" | "footer" | "progressBar" | "cards";
type RGBAT = number[];

/** What the visitor can change in one part of the page. Only the header, the sidebar and the footer have a font and margins. */
type LayoutT = {
    backgroundColor: RGBAT;
    opacity: number;
    color?: RGBAT;
    marginsColor?: RGBAT;
};

type DraftT = {
    header: SettingsT["header"];
    body: SettingsT["body"];
    sidebar: SettingsT["sidebar"];
    footer: SettingsT["footer"];
    progressBar: SettingsT["progressBar"];
    cards: SettingsT["cards"];
};

type ColorsFormPropsT = {
    onClose: () => void;
    /** Opens the ready themes modal (the simple way). */
    onOpenThemes?: () => void;
};

const TABS: LayoutKeyT[] = ["header", "body", "sidebar", "footer", "progressBar", "cards"];
/** Translation key of every tab (the layout keys are camelCase, the translation keys must be snake_case). */
const TAB_LABELS: Record<LayoutKeyT, string> = {
    header: "colors_tab_header",
    body: "colors_tab_body",
    sidebar: "colors_tab_sidebar",
    footer: "colors_tab_footer",
    progressBar: "colors_tab_progress_bar",
    cards: "colors_tab_cards",
};
const CHANNEL_LABELS = { red: "colors_red", green: "colors_green", blue: "colors_blue" } as const;
const CHANNELS = ["red", "green", "blue"] as const;
const MAX_CHANNEL = 255;
const MAX_OPACITY = 100;

/** The settings keep `[r, g, b, a]`; the color select works with "rgb(r, g, b)" (the alpha stays as it was). */
const toRgb = (color?: RGBAT): string => (color && color.length >= 3 ? `rgb(${color.slice(0, 3).join(", ")})` : "");
const fromRgb = (value: string, previous?: RGBAT): RGBAT => {
    const [r = 0, g = 0, b = 0] = (value.match(/\d+(\.\d+)?/g) ?? []).map(Number);
    return [r, g, b, previous?.[3] ?? 1];
};

const rgba = (color?: RGBAT | string): string => {
    if (!color) return "transparent";
    if (typeof color === "string") return color;
    return `rgba(${color.join(",")})`;
};

type ChannelSliderPropsT = {
    label: string;
    value: number;
    max: number;
    onChange: (value: number) => void;
};

function ChannelSlider({ label, value, max, onChange }: ChannelSliderPropsT): JSX.Element {
    const id = useId();
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <Label id={id}>{label}</Label>
                <span className="text-sm tabular-nums text-muted-foreground" dir="ltr">
                    {value}
                </span>
            </div>
            <Slider
                min={0}
                max={max}
                step={1}
                value={[value]}
                aria-label={label}
                aria-labelledby={id}
                onValueChange={([next]) => onChange(next)}
            />
        </div>
    );
}

/** Lets the visitor choose the colors of the header, body, sidebar, footer, progress bar and cards, with a live preview. */
export function ColorsForm({ onClose, onOpenThemes }: ColorsFormPropsT): JSX.Element {
    const { t } = useTranslation("common");
    const settings = useSettingsStore((s) => s.settings);
    const { replaceSettings, resetSettings } = useSettingsStore();

    const visibleId = useId();
    const backgroundColorId = useId();
    const fontColorId = useId();
    const marginsColorId = useId();
    const [tab, setTab] = useState<LayoutKeyT>("header");
    const [draft, setDraft] = useState<DraftT>(() => ({
        header: settings.header,
        body: settings.body,
        sidebar: settings.sidebar,
        footer: settings.footer,
        progressBar: settings.progressBar,
        cards: settings.cards,
    }));

    const layout: LayoutT = draft[tab];
    // header / sidebar / footer: font + margins colors; cards: font color only
    const hasFont = tab !== "body" && tab !== "progressBar";
    const hasMargins = hasFont && tab !== "cards";

    const updateLayout = (patch: Partial<LayoutT>): void =>
        setDraft((current) => ({ ...current, [tab]: { ...current[tab], ...patch } }) as DraftT);

    const setChannel = (index: number, value: number): void =>
        updateLayout({
            backgroundColor: layout.backgroundColor.map((channel, i) => (i === index ? value : channel)),
        });

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();

        const next: SettingsT = {
            ...settings,
            header: { ...settings.header, ...draft.header },
            body: { ...settings.body, ...draft.body },
            sidebar: { ...settings.sidebar, ...draft.sidebar },
            footer: { ...settings.footer, ...draft.footer },
            progressBar: { ...settings.progressBar, ...draft.progressBar },
            cards: { ...settings.cards, ...draft.cards },
        };
        new Visitor().setSettings(next);
        replaceSettings(next);
        onClose();
    };

    const handleReset = (): void => {
        resetSettings();
        onClose();
    };

    /** The background is its own layer, so the opacity of a part fades only the fill, never its margins (border) or its text. */
    const previewPart = (key: LayoutKeyT) => {
        const part: LayoutT = draft[key];
        return {
            style: {
                color: rgba(part.color ?? [0, 0, 0, 1]),
                borderColor: rgba(part.marginsColor ?? [0, 0, 0, 0]),
            },
            "aria-pressed": tab === key,
            onClick: () => setTab(key),
            className: cn(
                "relative isolate flex items-center justify-center overflow-hidden border-4 border-solid text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                tab === key && "ring-2 ring-ring",
            ),
            fill: (
                <span
                    aria-hidden
                    className="absolute inset-0 -z-10"
                    style={{
                        backgroundColor: rgba(part.backgroundColor),
                        opacity: part.opacity / MAX_OPACITY,
                    }}
                />
            ),
        };
    };

    const renderPart = (key: LayoutKeyT, label: string, extraClassName: string): JSX.Element => {
        const { fill, ...props } = previewPart(key);
        return (
            <button type="button" {...props} className={cn(props.className, extraClassName)}>
                {fill}
                {label}
            </button>
        );
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <div
                role="group"
                aria-label={t("colors_preview")}
                className="relative flex h-[40vmin] min-h-48 w-full flex-col gap-1 overflow-hidden rounded-md border bg-muted p-1"
            >
                {/* the background is its own layer, so the opacity of the body does not fade the parts on top of it */}
                <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{
                        backgroundColor: rgba(draft.body.backgroundColor),
                        opacity: draft.body.opacity / MAX_OPACITY,
                    }}
                />
                {renderPart("header", t(TAB_LABELS.header), "h-9 w-full")}
                <button
                    type="button"
                    onClick={() => setTab("progressBar")}
                    aria-pressed={tab === "progressBar"}
                    style={{
                        backgroundColor: rgba(draft.progressBar.backgroundColor),
                        opacity: draft.progressBar.opacity / MAX_OPACITY,
                    }}
                    className={cn(
                        "relative h-5 w-full text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        tab === "progressBar" && "ring-2 ring-ring",
                    )}
                >
                    {t("colors_preview_progress_bar")}
                </button>
                <div className="relative flex min-h-0 flex-1 gap-1">
                    {renderPart("sidebar", t(TAB_LABELS.sidebar), "h-full w-9 rounded-md [writing-mode:vertical-rl]")}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <button
                            type="button"
                            onClick={() => setTab("body")}
                            aria-pressed={tab === "body"}
                            style={{ backgroundColor: rgba(draft.body.backgroundColor) }}
                            className={cn(
                                "flex-1 rounded-md text-sm text-black/60 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                tab === "body" && "ring-2 ring-ring",
                            )}
                        >
                            {t(TAB_LABELS.body)}
                        </button>
                        {/* two sample cards: the fill is its own layer, so the opacity never fades the label */}
                        <div className="flex h-12 gap-1">
                            {[0, 1].map((i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setTab("cards")}
                                    aria-pressed={tab === "cards"}
                                    className={cn(
                                        "relative isolate flex flex-1 items-center justify-center overflow-hidden rounded-md border border-solid border-black/20 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        tab === "cards" && "ring-2 ring-ring",
                                    )}
                                    style={{ color: rgba(draft.cards.color ?? [2, 8, 23, 1]) }}
                                >
                                    <span
                                        aria-hidden
                                        className="absolute inset-0 -z-10"
                                        style={{
                                            backgroundColor: rgba(draft.cards.backgroundColor),
                                            opacity: draft.cards.opacity / MAX_OPACITY,
                                        }}
                                    />
                                    {t(TAB_LABELS.cards)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                {renderPart("footer", t(TAB_LABELS.footer), "h-9 w-full")}
            </div>

            <Tabs value={tab} onValueChange={(value) => setTab(value as LayoutKeyT)} className="w-full">
                <TabsList className="grid h-auto w-full grid-cols-3 sm:grid-cols-6">
                    {TABS.map((item) => (
                        <TabsTrigger
                            key={item}
                            value={item}
                            className="w-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                        >
                            {t(TAB_LABELS[item])}
                        </TabsTrigger>
                    ))}
                </TabsList>

                <TabsContent value={tab} className="mt-4 flex flex-col gap-4">
                    {tab === "progressBar" && (
                        <div className="flex items-center justify-between gap-2">
                            <Label htmlFor={visibleId}>{t("colors_progress_bar_visible")}</Label>
                            <Switch
                                id={visibleId}
                                checked={draft.progressBar.isVisible}
                                onCheckedChange={(isVisible) =>
                                    setDraft((current) => ({
                                        ...current,
                                        progressBar: { ...current.progressBar, isVisible },
                                    }))
                                }
                            />
                        </div>
                    )}
                    {CHANNELS.map((channel, index) => (
                        <ChannelSlider
                            key={channel}
                            label={t(CHANNEL_LABELS[channel])}
                            max={MAX_CHANNEL}
                            value={layout.backgroundColor[index]}
                            onChange={(value) => setChannel(index, value)}
                        />
                    ))}
                    <ChannelSlider
                        label={t("colors_opacity")}
                        max={MAX_OPACITY}
                        value={layout.opacity}
                        onChange={(opacity) => updateLayout({ opacity })}
                    />

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={backgroundColorId}>{t("colors_background_color")}</Label>
                        <ColorSelect
                            id={backgroundColorId}
                            format="rgb"
                            value={toRgb(layout.backgroundColor)}
                            onChange={(value) => updateLayout({ backgroundColor: fromRgb(value, layout.backgroundColor) })}
                        />
                    </div>

                    {hasFont && (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor={fontColorId}>{t("colors_font_color")}</Label>
                            <ColorSelect
                                id={fontColorId}
                                format="rgb"
                                value={toRgb(layout.color)}
                                onChange={(value) => updateLayout({ color: fromRgb(value, layout.color) })}
                            />
                        </div>
                    )}
                    {hasMargins && (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor={marginsColorId}>{t("colors_margins_color")}</Label>
                            <ColorSelect
                                id={marginsColorId}
                                format="rgb"
                                value={toRgb(layout.marginsColor)}
                                onChange={(value) => updateLayout({ marginsColor: fromRgb(value, layout.marginsColor) })}
                            />
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            <div className="flex flex-wrap gap-2">
                <Button type="submit" className="w-full max-w-[100px]">
                    {t("colors_save")}
                </Button>
                <Button type="button" variant="secondary" onClick={handleReset} className="w-full max-w-[100px]">
                    {t("colors_reset")}
                </Button>
                {onOpenThemes && (
                    <Button type="button" variant="outline" onClick={onOpenThemes} className="gap-1.5">
                        <RiLayoutMasonryLine aria-hidden /> {t("themes_ready")}
                    </Button>
                )}
            </div>
        </form>
    );
}