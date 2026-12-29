"use client";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { Loader } from "../loaders/loader-ui";
import { PortalThemeProvider } from "../shadcn-ui/portal-container";
import { ModalShellBusy } from "./modal-shell-busy";
import { ModalShellContext } from "./modal-shell-context";
import { ModalShellHeader } from "./modal-shell-header";
import { MODAL_SIZES, MOTION, OVERLAY_THEMES, PANEL_THEMES } from "./modal-shell-styles";
import { usePrefersReducedMotion } from "./hooks/use-prefers-reduced-motion";
import type { ModalShellContextT, ModalShellPropsT, ModalTheme } from "./modal-shell-types";

/**
 * The shell of every modal that lives in a mini-app (dialog, animation, theme, expand).
 * A mini-app wraps it in a typed modal, e.g. `<AddEditTrackerModal open onClose tracker={tracker} />`.
 * Not exported from the shared barrel: import it by path, inside the `next/dynamic` of the wrapper.
 */
export function ModalShell({
    open,
    onClose,
    title,
    description,
    size = "lg",
    theme: initialTheme = "light",
    expandable = false,
    themeSwitcher = true,
    dismissible = true,
    onThemeChange,
    className,
    children,
}: ModalShellPropsT): JSX.Element | null {
    // The panel is portalled into <body>: give it the direction of the current language explicitly,
    // so the header (title / buttons) and the content flip for Arabic and Persian.
    const { i18n } = useTranslation();
    const dir = i18n.dir(i18n.language);
    const reducedMotion = usePrefersReducedMotion();
    const [theme, setThemeState] = useState<ModalTheme>(initialTheme);
    const [expanded, setExpanded] = useState<boolean>(false);
    const [busy, setBusy] = useState<boolean>(false);
    // `closing` plays the exit animation; `onClose` runs when it has finished.
    const [closing, setClosing] = useState<boolean>(false);
    const closingRef = useRef<boolean>(false);
    const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const overlayRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    const motion = reducedMotion ? MOTION.reduced : MOTION.full;

    const close = useCallback((): void => {
        if (closingRef.current) return;
        closingRef.current = true;
        setClosing(true);
        timerRef.current = setTimeout(() => onCloseRef.current(), motion.exitMs);
    }, [motion.exitMs]);

    // A parent that keeps the shell mounted and opens it again.
    useEffect(() => {
        if (!open) return;
        clearTimeout(timerRef.current);
        closingRef.current = false;
        // Needed as an effect: it also cancels the pending close timer, which render must not do.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setClosing(false);
    }, [open]);

    useEffect(() => () => clearTimeout(timerRef.current), []);

    const setTheme = useCallback((next: ModalTheme): void => {
        setThemeState(next);
        onThemeChange?.(next);
    }, [onThemeChange]);

    const context = useMemo<ModalShellContextT>(
        () => ({ close, theme, setTheme, expanded, busy, setBusy }),
        [close, theme, setTheme, expanded, busy],
    );

    // The content is inert while busy: keep the focus on the dialog instead of losing it.
    useEffect(() => {
        if (busy) panelRef.current?.focus();
    }, [busy]);

    // The visitor cannot dismiss the modal while it is busy (e.g. while a form is being saved).
    const canDismiss = dismissible && !busy;

    if (!open) return null;

    const animation: CSSProperties = { animationDuration: `${closing ? motion.exitMs : motion.enterMs}ms` };

    return (
        <DialogPrimitive.Root open={!closing} onOpenChange={(next) => { if (!next && canDismiss) close(); }}>
            {/* forceMount: Radix removes a direct child of Portal that has no animation of its own (our centering box)
                the moment `open` becomes false, which cut the closing animation. Overlay and Content still
                wait for their own animation; the whole shell is unmounted by `onClose` after EXIT. */}
            <DialogPrimitive.Portal forceMount>
                <DialogPrimitive.Overlay
                    ref={overlayRef}
                    style={animation}
                    className={cn(
                        "fixed inset-0 z-[110] transition-colors duration-300",
                        motion.overlay,
                        OVERLAY_THEMES[theme],
                    )}
                />
                {/* The centering box is not the overlay: a blurred panel needs the page behind it, not a parent with a filter. */}
                <div className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center p-2 sm:p-4">
                    <DialogPrimitive.Content
                        ref={panelRef}
                        style={animation}
                        data-theme={theme}
                        dir={dir}
                        // Without a description, tell Radix that none is expected (it warns otherwise).
                        {...(description ? {} : { "aria-describedby": undefined })}
                        // Only a click on the backdrop closes the modal (toasts, selects... don't).
                        onInteractOutside={(e) => {
                            if (!canDismiss || e.target !== overlayRef.current) e.preventDefault();
                        }}
                        onEscapeKeyDown={(e) => { if (!canDismiss) e.preventDefault(); }}
                        // Keep the focus on the dialog itself, not on the first header button.
                        onOpenAutoFocus={(e) => {
                            e.preventDefault();
                            panelRef.current?.focus();
                        }}
                        className={cn(
                            "pointer-events-auto flex max-h-full w-full flex-col overflow-hidden rounded-xl border border-border shadow-2xl outline-none",
                            "transition-[max-width] duration-300 motion-reduce:transition-none",
                            motion.panel,
                            expanded ? "h-full max-w-full" : MODAL_SIZES[size],
                            PANEL_THEMES[theme],
                            className,
                        )}
                    >
                        <ModalShellHeader
                            title={title}
                            description={description}
                            theme={theme}
                            expanded={expanded}
                            expandable={expandable}
                            themeSwitcher={themeSwitcher}
                            dismissible={canDismiss}
                            onThemeChange={setTheme}
                            onToggleExpanded={() => setExpanded((value) => !value)}
                            onClose={close}
                        />
                        {/* selects / popovers of the content render in <body>: they take the dark theme from here */}
                        <PortalThemeProvider value={theme === "dark" ? "dark" : ""}>
                        <ModalShellContext.Provider value={context}>
                            {/* `relative`: the loader covers this visible box, not the (taller) scrolled content. */}
                            <div className="relative flex min-h-0 flex-1 flex-col">
                                <div
                                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
                                    inert={busy}
                                    aria-busy={busy}
                                >
                                    <Suspense fallback={<Loader size={100} minHeight={200} />}>
                                        {/* `context.close` reads refs only when it is called (from an event handler), never during render. */}
                                        {/* eslint-disable-next-line react-hooks/refs */}
                                        {typeof children === "function" ? children(context) : children}
                                    </Suspense>
                                </div>
                                {busy && <ModalShellBusy />}
                            </div>
                        </ModalShellContext.Provider>
                        </PortalThemeProvider>
                    </DialogPrimitive.Content>
                </div>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
