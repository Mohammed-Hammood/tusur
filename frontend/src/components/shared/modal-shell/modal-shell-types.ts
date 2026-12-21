import type { ReactNode } from "react";

/** Look of the modal: `blurred` is a translucent "glass" panel over a blurred page. */
export type ModalTheme = "light" | "dark" | "blurred";

/** Maximum width of the modal (the modal is never wider than the screen). */
export type ModalSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "full" | "fit-content";

/** What the content of a modal can read and do (also available through `useModalShell`). */
export type ModalShellContextT = {
    /** Plays the closing animation, then calls `onClose`. Use it for "saved" / "cancel" / "done". */
    close: () => void;
    theme: ModalTheme;
    setTheme: (theme: ModalTheme) => void;
    expanded: boolean;
    /** True while the modal shows its loader (e.g. a form is being saved). */
    busy: boolean;
    /** Prefer the `useModalBusy(isLoading)` hook. */
    setBusy: (busy: boolean) => void;
};

export type ModalShellPropsT = {
    open: boolean;
    /** Called when the modal is closed, after the closing animation has finished. Set the `open` state to false here. */
    onClose: () => void;
    /** Shown in the header and read by screen readers. Pass an already translated text. */
    title: string;
    /** Optional second line under the title (also the accessible description). */
    description?: string;
    /** Default: "lg". */
    size?: ModalSize;
    /** The theme the modal opens with (the visitor can switch it). Default: "light". */
    theme?: ModalTheme;
    /** Shows the expand / collapse button and expands on double click of the header. */
    expandable?: boolean;
    /** Shows the three theme buttons (light, dark, blurred) in the header. Default: true. */
    themeSwitcher?: boolean;
    /** When false the visitor cannot close the modal (Esc, click outside, close button), e.g. while saving. Default: true. */
    dismissible?: boolean;
    onThemeChange?: (theme: ModalTheme) => void;
    /** Extra classes for the panel. */
    className?: string;
    children: ReactNode | ((context: ModalShellContextT) => ReactNode);
};
