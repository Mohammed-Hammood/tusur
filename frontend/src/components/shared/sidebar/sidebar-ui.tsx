"use client";
import { useCallback, useEffect, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useSettingsStore } from "@/shared/store";
import { useAuth } from "@/components/shared/hooks";
import { AppIcon } from "@/components/shared/icons";
import { ColorsModal, SettingsModal, LanguageModal, ThemePresetsModal } from "@/components/shared/modals";
import { Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";

type SidebarDirectionT = "left" | "right";
type ModalNameT = "colors" | "themes" | "settings" | "language" | "notifications";

/** What a modal that the app layer gives to the sidebar receives (the notifications modal). */
export type SidebarModalPropsT = {
    open: boolean;
    onClose: () => void;
};

type SidebarPropsT = {
    /**
     * The notifications modal and the unread count belong to their own mini-app, and shared code must not import
     * a mini-app: the layout (ClientComponents) passes them in. Without the modal, the button is not shown.
     */
    NotificationsModal?: ComponentType<SidebarModalPropsT>;
    /** Gives the number of unread notifications to its `children` (for the badge). */
    UnreadNotificationsCount?: ComponentType<{ children: (count: number) => ReactNode }>;
};

/** The count shown in a badge: "99+" above two digits. */
const formatCount = (count: number): string => (count > 99 ? "99+" : String(count));

/**
 * Colors come from the visitor's theme (CSS variables set in theme-variables.tsx),
 * so they are applied with arbitrary values instead of the shadcn tokens.
 */
const SIDEBAR_BUTTON_CLASS = cn(
    // the icon keeps its place at the edge of the screen (px-2), the label follows it when the sidebar is wide
    "h-10 w-full shrink-0 justify-start gap-3 rounded-none bg-transparent px-2 py-0 text-[color:var(--sidebar-color)]",
    "hover:bg-[var(--sidebar-hover)] hover:text-[color:var(--sidebar-color)]",
    "focus-visible:ring-inset focus-visible:ring-offset-0",
);

/** The sidebar sits on a physical side of the screen: this is the visitor's choice, not the text direction. */
const SIDEBAR_POSITION_CLASS: Record<SidebarDirectionT, string> = {
    left: "left-px right-auto animate-sidebar-to-left",
    right: "right-0.5 left-auto animate-sidebar-to-right",
};

/**
 * Text next to an icon: hidden while the sidebar is narrow (30px), shown when it widens
 * on hover or keyboard focus.
 */
function Label({ text }: { text: string }) {
    return (
        <span
            dir="auto"
            className={cn(
                "truncate whitespace-nowrap text-sm font-normal opacity-0 transition-opacity duration-150",
                "group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100",
            )}
        >
            {text}
        </span>
    );
}

function Badge({ count, label }: { count: number; label: string }) {
    if (count <= 0) return null;
    return (
        <span
            title={label}
            aria-label={`${label}: ${count}`}
            className="pointer-events-none absolute end-0.5 top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-red-600 px-0.5 text-[10px] font-medium leading-none text-white"
        >
            {formatCount(count)}
        </span>
    );
}

type ActionT = {
    key: string;
    title: string;
    icon: string;
    onClick: () => void;
    pressed?: boolean;
    badge?: ReactNode;
};

type LinkT = {
    key: string;
    title: string;
    icon: string;
    href: string;
};

const LINKS: LinkT[] = [
    { key: "users", title: "sidebar_users", icon: "users", href: AppRoutes.users },
];

export function Sidebar({ NotificationsModal, UnreadNotificationsCount }: SidebarPropsT) {
    const { t } = useTranslation("common");
    const sidebar = useSettingsStore((s) => s.settings.sidebar);
    const setSettings = useSettingsStore((s) => s.setSettings);
    const { isAuthenticated } = useAuth();

    const [openedModal, setOpenedModal] = useState<ModalNameT | null>(null);
    const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

    const direction: SidebarDirectionT = sidebar.direction === "right" ? "right" : "left";
    const closeModal = () => setOpenedModal(null);
    const toggleModal = (name: ModalNameT) => {
        setOpenedModal((current) => (current === name ? null : name));
    };

    const toggleFullScreen = useCallback((): void => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(console.error);
        } else {
            document.documentElement.requestFullscreen().catch(console.error);
        }
    }, []);

    // Keep the icon in sync however the visitor enters or leaves the fullscreen (button, F11, the browser's own Esc).
    useEffect(() => {
        const sync = () => setIsFullScreen(Boolean(document.fullscreenElement));
        sync();
        document.addEventListener("fullscreenchange", sync);
        return () => document.removeEventListener("fullscreenchange", sync);
    }, []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "F11") return;
            event.preventDefault();
            toggleFullScreen();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [toggleFullScreen]);

    if (!sidebar.isVisible) return null;

    const actions: ActionT[] = [
        {
            key: "direction",
            title: "sidebar_switch_direction",
            icon: `arrow-${direction === "right" ? "left" : "right"}`,
            onClick: () =>
                setSettings({ param: "sidebar", key: "direction", value: direction === "left" ? "right" : "left" }),
        },
        // ready themes first (one click); "Customize colors" in that window leads to the advanced colors
        { key: "colors", title: "sidebar_colors", icon: "theme", onClick: () => setOpenedModal("themes") },
        { key: "language", title: "sidebar_language", icon: "language", onClick: () => toggleModal("language") },
        {
            key: "fullscreen",
            title: "sidebar_fullscreen",
            icon: isFullScreen ? "fullscreen-exit" : "fullscreen",
            onClick: toggleFullScreen,
            pressed: isFullScreen,
        },
        { key: "settings", title: "sidebar_settings", icon: "settings", onClick: () => toggleModal("settings") },
        // the notifications are only for logged in users
        ...(NotificationsModal && isAuthenticated
            ? [
                  {
                      key: "notifications",
                      title: "sidebar_notifications",
                      icon: "notifications",
                      onClick: () => setOpenedModal("notifications"),
                      badge: UnreadNotificationsCount && (
                          <UnreadNotificationsCount>
                              {(count) => <Badge count={count} label={t("sidebar_new_notifications")} />}
                          </UnreadNotificationsCount>
                      ),
                  },
              ]
            : []),
    ];

    return (
        <>
            <nav
                aria-label={t("sidebar_label")}
                // the icons stay at the edge of the screen the sidebar is on, whatever the language direction
                dir={direction === "left" ? "ltr" : "rtl"}
                className={cn(
                    "group/sidebar fixed top-14 z-[101] flex h-[calc(100%-60px)] max-h-full w-[30px] flex-col overflow-y-auto overflow-x-hidden",
                    // wide with labels: on hover after a short pause (no flicker when the mouse passes by), or on focus
                    "transition-[width,box-shadow] duration-200 hover:w-52 hover:shadow-xl hover:delay-200 focus-within:w-52 focus-within:shadow-xl",
                    // wide, it covers the page: the labels stay readable over it
                    "hover:backdrop-blur-md focus-within:backdrop-blur-md",
                    "rounded-[5px] border border-[var(--sidebar-margins)] bg-[var(--sidebar-bg)] text-[color:var(--sidebar-color)]",
                    "opacity-[var(--sidebar-opacity)] transition-opacity hover:opacity-100 focus-within:opacity-100",
                    "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                    SIDEBAR_POSITION_CLASS[direction],
                )}
            >
                {actions.map(({ key, title, icon, onClick, pressed, badge }) => (
                    <Button
                        key={key}
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn("relative", SIDEBAR_BUTTON_CLASS)}
                        onClick={onClick}
                        title={t(title)}
                        aria-pressed={pressed}
                    >
                        <span className="shrink-0"><AppIcon name={icon} className="size-4" /></span>
                        <Label text={t(title)} />
                        {badge}
                    </Button>
                ))}

                {LINKS.map(({ key, title, icon, href }) => (
                    <Button
                        key={key}
                        asChild
                        variant="ghost"
                        size="icon"
                        className={SIDEBAR_BUTTON_CLASS}
                    >
                        <Link href={href} title={t(title)}>
                            <span className="shrink-0"><AppIcon name={icon} className="size-4" /></span>
                            <Label text={t(title)} />
                        </Link>
                    </Button>
                ))}
            </nav>

            <ColorsModal open={openedModal === "colors"} onClose={closeModal} onOpenThemes={() => setOpenedModal("themes")} />
            <ThemePresetsModal open={openedModal === "themes"} onClose={closeModal} onOpenAdvanced={() => setOpenedModal("colors")} />
            <SettingsModal open={openedModal === "settings"} onClose={closeModal} />
            <LanguageModal open={openedModal === "language"} onClose={closeModal} />
            {NotificationsModal && <NotificationsModal open={openedModal === "notifications"} onClose={closeModal} />}
        </>
    );
}
