import type { ModalSize, ModalTheme } from "./modal-shell-types";

/**
 * Opening / closing animation: the panel scales and fades, the backdrop fades.
 * The exit duration decides when `onClose` runs. The keyframes are in styles/globals.css (@theme).
 * For visitors who asked the system for less motion only the fade is kept (no scale, no movement).
 */
export const MOTION = {
    full: {
        enterMs: 600,
        exitMs: 500,
        panel: "data-[state=open]:animate-modal-in data-[state=closed]:animate-modal-out",
        overlay: "data-[state=open]:animate-modal-fade-in data-[state=closed]:animate-modal-fade-out",
    },
    reduced: {
        enterMs: 200,
        exitMs: 150,
        panel: "data-[state=open]:animate-modal-fade-in data-[state=closed]:animate-modal-fade-out",
        overlay: "data-[state=open]:animate-modal-fade-in data-[state=closed]:animate-modal-fade-out",
    },
} as const;

/** Order of the theme buttons in the header. */
export const MODAL_THEMES: readonly ModalTheme[] = ["light", "dark", "blurred"];

export const MODAL_SIZES: Record<ModalSize, string> = {
    xs: "max-w-[400px]",
    sm: "max-w-[500px]",
    md: "max-w-[600px]",
    lg: "max-w-[700px]",
    xl: "max-w-[800px]",
    "2xl": "max-w-[900px]",
    "fit-content": "w-fit",
    full: "max-w-full",
};

/** The dark panel adds the `dark` class, so the shadcn tokens (inputs, tabs, buttons) switch with it. */
export const PANEL_THEMES: Record<ModalTheme, string> = {
    light: "bg-background text-foreground",
    dark: "dark bg-background text-foreground",
    blurred: "border-white/40 bg-background/60 text-foreground backdrop-blur-xl backdrop-saturate-150",
};

export const OVERLAY_THEMES: Record<ModalTheme, string> = {
    light: "bg-black/60",
    dark: "bg-black/75",
    blurred: "bg-black/20 backdrop-blur-xs",
};
