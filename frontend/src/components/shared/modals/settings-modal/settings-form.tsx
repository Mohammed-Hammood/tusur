"use client";
import { useTranslation } from "react-i18next";
import { RiRestartLine } from "react-icons/ri";
import {
    Button,
    Label,
    Switch,
} from "@/components/shared/shadcn-ui";
import { useSettingsStore } from "@/shared/store";
import { FONT_FAMILIES } from "@/shared/constants";
import { FontFamilySelect } from "@/components/shared/font-family-select";

type SettingsFormPropsT = {
    onClose: () => void;
};


/** Site settings opened from the sidebar. Every change is applied and saved at once; "Save" only closes the modal. */
export function SettingsForm({ onClose }: SettingsFormPropsT) {
    const { t } = useTranslation("common");
    const settings = useSettingsStore((s) => s.settings);
    const setSettings = useSettingsStore((s) => s.setSettings);

    const switches = [
        {
            id: "setting-trackers-progress",
            label: t("settings_trackers_progress_bar"),
            checked: settings.trackers.progressBarVisibility,
            onChange: (value: boolean) => setSettings({ param: "trackers", key: "progressBarVisibility", value }),
        },
        {
            id: "setting-scroll-to-top",
            label: t("settings_scroll_to_top"),
            checked: settings.scrollToTop.isVisible,
            onChange: (value: boolean) => setSettings({ param: "scrollToTop", key: "isVisible", value }),
        },
        {
            id: "setting-path-bar",
            label: t("settings_path_bar"),
            checked: settings.pathBar.isVisible,
            onChange: (value: boolean) => setSettings({ param: "pathBar", key: "isVisible", value }),
        },
        {
            id: "setting-progress-bar-visibility",
            label: t("settings_progress_bar"),
            checked: settings.progressBar.isVisible,
            onChange: (value: boolean) => setSettings({ param: "progressBar", key: "isVisible", value }),
        },
    ];

    const resetSettings = (): void => {
        setSettings({ param: "body", key: "fontFamily", value: "system-ui" });
        setSettings({ param: "progressBar", key: "backgroundColor", value: "red" });
        setSettings({ param: "progressBar", key: "isVisible", value: true });
        setSettings({ param: "scrollToTop", key: "isVisible", value: true });
        setSettings({ param: "pathBar", key: "isVisible", value: true });
        setSettings({ param: "goals", key: "progressBarVisibility", value: true });
    };

    return (
        <div className="flex flex-col gap-4 p-2">
            <ul className="flex flex-col divide-y rounded-lg border">
                {switches.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-3 py-3">
                        <Label htmlFor={item.id} className="flex-1 cursor-pointer text-sm font-medium">
                            {item.label}
                        </Label>
                        <span className="text-xs text-muted-foreground" aria-hidden>
                            {t(item.checked ? "settings_shown" : "settings_hidden")}
                        </span>
                        <Switch id={item.id} checked={item.checked} onCheckedChange={item.onChange} />
                    </li>
                ))}
                <li className="flex flex-col gap-2 px-3 py-3">
                    <Label htmlFor="setting-font-family" className="text-sm font-medium">
                        {t("settings_font_family")}
                    </Label>
                    <FontFamilySelect
                        id="setting-font-family"
                        // a saved value that is not in the list (the old default "new times roman") shows as the default font
                        value={(FONT_FAMILIES as readonly string[]).includes(settings.body.fontFamily) ? settings.body.fontFamily : "system-ui"}
                        onChange={(value) => setSettings({ param: "body", key: "fontFamily", value })}
                    />
                </li>
            </ul>

            <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={onClose}>
                    {t("settings_save")}
                </Button>
                <Button type="button" variant="secondary" className="gap-1.5" onClick={resetSettings}>
                    <RiRestartLine aria-hidden /> {t("settings_reset")}
                </Button>
            </div>
        </div>
    );
}
