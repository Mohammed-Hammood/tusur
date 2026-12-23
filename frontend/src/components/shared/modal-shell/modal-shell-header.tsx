"use client";
import { Droplets, Maximize2, Minimize2, Moon, Sun, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { Button } from "../shadcn-ui/button";
import { MODAL_THEMES } from "./modal-shell-styles";
import type { ModalTheme } from "./modal-shell-types";

type Props = {
    title: string;
    description?: string;
    theme: ModalTheme;
    expanded: boolean;
    expandable: boolean;
    themeSwitcher: boolean;
    dismissible: boolean;
    onThemeChange: (theme: ModalTheme) => void;
    onToggleExpanded: () => void;
    onClose: () => void;
};

const THEME_ICONS: Record<ModalTheme, typeof Sun> = { light: Sun, dark: Moon, blurred: Droplets };
const THEME_LABELS: Record<ModalTheme, string> = {
    light: "modal_theme_light",
    dark: "modal_theme_dark",
    blurred: "modal_theme_blurred",
};

const ICON_BUTTON = "h-8 w-8 text-muted-foreground hover:text-foreground [&_svg]:size-4";

export function ModalShellHeader(props: Props): JSX.Element {
    const { title, description, theme, expanded, expandable, themeSwitcher, dismissible } = props;
    const { onThemeChange, onToggleExpanded, onClose } = props;
    const { t } = useTranslation("common");

    const ExpandIcon = expanded ? Minimize2 : Maximize2;
    const expandLabel = t(expanded ? "modal_collapse" : "modal_expand");

    return (
        // a <div>: the modal title bar is not a page header (the site header colors are on the header element only)
        <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/60 py-1.5 ps-4 pe-2 text-foreground">
            <div className="min-w-0 flex-1 cursor-default py-1" onDoubleClick={expandable ? onToggleExpanded : undefined}>
                <DialogPrimitive.Title className="truncate text-base font-semibold leading-tight">
                    {title}
                </DialogPrimitive.Title>
                {description && (
                    <DialogPrimitive.Description className="truncate text-xs text-muted-foreground">
                        {description}
                    </DialogPrimitive.Description>
                )}
            </div>

            <div className="flex shrink-0 items-center">
                {themeSwitcher && (
                    <div
                        role="group"
                        aria-label={t("modal_theme")}
                        className="me-1 flex items-center gap-0.5 rounded-full border border-border bg-background/60 p-0.5"
                    >
                        {MODAL_THEMES.map((item) => {
                            const Icon = THEME_ICONS[item];
                            const selected = item === theme;
                            return (
                                <button
                                    key={item}
                                    type="button"
                                    aria-pressed={selected}
                                    title={t(THEME_LABELS[item])}
                                    aria-label={t(THEME_LABELS[item])}
                                    onClick={() => onThemeChange(item)}
                                    className={cn(
                                        "flex size-7 items-center justify-center rounded-full transition-colors [&_svg]:size-4",
                                        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                        selected
                                            ? "bg-primary text-primary-foreground"
                                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                                    )}
                                >
                                    <Icon aria-hidden />
                                </button>
                            );
                        })}
                    </div>
                )}
                {expandable && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn(ICON_BUTTON, "mx-1")}
                        onClick={onToggleExpanded}
                        title={expandLabel}
                        aria-label={expandLabel}
                        aria-pressed={expanded}
                    >
                        <ExpandIcon aria-hidden />
                    </Button>
                )}
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={cn(ICON_BUTTON, "bg-red-500 hover:bg-red-600 hover:text-white text-white")}
                    onClick={onClose}
                    disabled={!dismissible}
                    title={t("modal_close")}
                    aria-label={t("modal_close")}
                >
                    <X aria-hidden />
                </Button>
            </div>
        </div>
    );
}
