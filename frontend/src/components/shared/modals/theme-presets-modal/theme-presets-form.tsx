"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiCheckLine, RiPaletteLine } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { useSettingsStore } from "@/shared/store";
import { applyThemePreset, FAMILY_THEMES, matchingPreset, SINGLE_THEMES, THEME_PRESETS, THEME_SHADES, type ThemePresetT } from "./theme-presets";

type ThemePresetsFormPropsT = {
    onClose: () => void;
    /** Opens the advanced (custom) colors modal. */
    onOpenAdvanced?: () => void;
};

const rgba = (color: number[]): string => `rgba(${color.join(",")})`;

/** Small picture of the site in the colors of the theme: header, sidebar, page with two cards, footer. */
function PresetPreview({ preset }: { preset: ThemePresetT }) {
    const layout = { backgroundColor: rgba(preset.layout.background), color: rgba(preset.layout.text), borderColor: rgba(preset.layout.margins) };
    const card = { backgroundColor: rgba(preset.cards.background), color: rgba(preset.cards.text) };
    return (
        <span aria-hidden className="grid h-16 w-full grid-cols-[1rem_1fr] grid-rows-[1rem_3px_1fr_0.75rem] gap-0.5 overflow-hidden rounded-md p-0.5" style={{ backgroundColor: rgba(preset.body) }}>
            <span className="col-span-2 rounded-sm border-b" style={layout} />
            <span className="col-span-2 rounded-full" style={{ backgroundColor: rgba(preset.progressBar) }} />
            <span className="rounded-sm border-e" style={layout} />
            <span className="grid grid-cols-2 gap-1 p-1">
                {[0, 1].map((i) => (
                    <span key={i} className="flex flex-col gap-0.5 rounded-sm p-1 shadow-xs" style={card}>
                        <span className="h-1 w-3/4 rounded-full bg-current opacity-80" />
                        <span className="h-1 w-1/2 rounded-full bg-current opacity-50" />
                    </span>
                ))}
            </span>
            <span className="col-span-2 rounded-sm border-t" style={layout} />
        </span>
    );
}

type ThemeOptionProps = {
    preset: ThemePresetT;
    /** full name, read by screen readers ("Light teal") */
    label: string;
    /** shown under the preview in a family row ("Light"); the full name otherwise */
    shortLabel?: string;
    selected: boolean;
    onSelect: (id: string) => void;
    /** Double click: saves this theme and closes the modal. */
    onPick: (id: string) => void;
};

function ThemeOption({ preset, label, shortLabel, selected, onSelect, onPick }: ThemeOptionProps) {
    return (
        <button
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            onClick={() => onSelect(preset.id)}
            onDoubleClick={() => onPick(preset.id)}
            className={cn(
                "relative flex w-full flex-col gap-1 rounded-lg border border-border bg-transparent p-1 text-xs text-inherit transition",
                "hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                selected && "border-primary ring-2 ring-primary",
            )}
        >
            <PresetPreview preset={preset} />
            <span className="truncate font-medium">{shortLabel ?? label}</span>
            {selected && (
                <span className="absolute inset-e-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                    <RiCheckLine className="size-3.5" aria-hidden />
                </span>
            )}
        </button>
    );
}

/**
 * Ready themes: choose one and save, or double click a theme to save it and close at once
 * (no customizing; "Customize colors" opens the advanced colors modal).
 */
export function ThemePresetsForm({ onClose, onOpenAdvanced }: ThemePresetsFormPropsT) {
    const { t } = useTranslation("common");
    const settings = useSettingsStore((s) => s.settings);
    const { replaceSettings } = useSettingsStore();
    const [selected, setSelected] = useState<string | null>(() => matchingPreset(settings)?.id ?? null);

    const save = (id: string | null = selected): void => {
        const preset = THEME_PRESETS.find((item) => item.id === id);
        if (!preset) return;
        const next = applyThemePreset(settings, preset);
        replaceSettings(next);
        onClose();
    };

    return (
        <div className="flex flex-col gap-4 p-2">
            <p className="text-sm text-muted-foreground">{t("themes_description")}</p>

            {/* one radio group for all the themes: the singles, then a row of five shades per color family */}
            <div role="radiogroup" aria-label={t("themes_title")} className="flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-2">
                    {SINGLE_THEMES.map((preset) => (
                        <ThemeOption key={preset.id} preset={preset} label={t(`theme_${preset.id}`)} selected={selected === preset.id} onSelect={setSelected} onPick={save} />
                    ))}
                </div>
                {Object.entries(FAMILY_THEMES).map(([family, presets]) => (
                    <section key={family} className="flex flex-col gap-1.5" aria-label={t(`theme_${family}`)}>
                        <h3 className="text-sm font-semibold">{t(`theme_${family}`)}</h3>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {presets.map((preset, i) => (
                                <ThemeOption
                                    key={preset.id}
                                    preset={preset}
                                    label={t(`theme_shade_${THEME_SHADES[i]}`, { name: t(`theme_${family}`) })}
                                    shortLabel={t(`theme_shade_short_${THEME_SHADES[i]}`)}
                                    selected={selected === preset.id}
                                    onSelect={setSelected}
                                    onPick={save}
                                />
                            ))}
                        </div>
                    </section>
                ))}
            </div>

            {/* action buttons at the start of the row: the main action first (README 1.5) */}
            <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => save()} disabled={!selected}>
                    {t("themes_save")}
                </Button>
                {onOpenAdvanced && (
                    <Button type="button" variant="outline" className="gap-1.5" onClick={onOpenAdvanced}>
                        <RiPaletteLine aria-hidden /> {t("themes_customize")}
                    </Button>
                )}
            </div>
        </div>
    );
}
