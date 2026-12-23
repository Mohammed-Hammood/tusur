"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { RiMenuFoldLine, RiMenuUnfoldLine } from "react-icons/ri";
import { useSettingsStore } from "@/shared/store";
// eslint-disable-next-line no-restricted-imports
import { selectUnreadTotal, useMessagesStore } from "@/components/messages/store";
// eslint-disable-next-line no-restricted-imports
import { useNotificationsStore } from "@/components/notifications/store";
import { useAuth } from "@/components/shared/hooks";
import { AppIcon } from "@/components/shared/icons";
import { SearchModal, ColorsModal, SettingsModal, LanguageModal, ThemePresetsModal } from "@/components/shared/modals";
import { Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import i18nConfig from "@/shared/i18n/i18n-config";
import { AppRoutes } from "@/shared/routes";

type SidebarDirectionT = "left" | "right";
type ModalNameT = "search" | "colors" | "themes" | "settings" | "language" | "notifications" | "messages";

/** What a modal that the app layer gives to the sidebar receives (typed modals of mini-apps, e.g. MessagesModal). */
export type SidebarModalPropsT = {
    open: boolean;
    onClose: () => void;
};

type SidebarPropsT = {
    /**
     * The modals of the notifications and the messages belong to their own mini-apps, and shared code must not import
     * a mini-app: the layout (ClientComponents) passes them in. Without one, its button does nothing.
     */
    NotificationsModal?: ComponentType<SidebarModalPropsT>;
    MessagesModal?: ComponentType<SidebarModalPropsT>;
};

/** The count shown in a badge: "99+" above two digits. */
const formatCount = (count: number): string => (count > 99 ? "99+" : String(count));

/**
 * Colors come from the visitor's theme (CSS variables set in theme-variables.tsx),
 * so they are applied with arbitrary values instead of the shadcn tokens.
 */
const SIDEBAR_BUTTON_CLASS = cn(
    // the icon keeps its place at the edge of the screen (px-2), the label follows it when the sidebar is wide
    "h-10 w-full shrink-0 justify-start gap-3 rounded-none bg-transparent px-2 py-0 text-(--sidebar-color)",
    "hover:bg-(--sidebar-hover) hover:text-(--sidebar-color)",
    "focus-visible:ring-inset focus-visible:ring-offset-0",
);

/**
 * The sidebar sits on a physical side of the screen (the visitor's choice), while its icons and names follow the
 * language direction like the rest of the page: in Arabic the icon is on the right and its name on its left.
 */
const SIDEBAR_POSITION_CLASS: Record<SidebarDirectionT, string> = {
    left: "left-px right-auto animate-sidebar-to-left",
    right: "right-0.5 left-auto animate-sidebar-to-right",
};

/*
 * The open sidebar is w-52. From 651px wide screens it opens beside the page, which makes room for it (globals.css
 * uses the same values); on phones it stays thin and the button only shows the names over the page for a moment.
 * Breakpoints are written out in full (min-[651px]:, max-[650px]:): Tailwind only finds whole class names.
 */
const PHONE_QUERY = "(max-width: 650px)";

/** Whether the screen is a phone's (always false on the server and in the first render). */
function useIsPhone(): boolean {
    return useSyncExternalStore(
        (onChange) => {
            const query = window.matchMedia(PHONE_QUERY);
            query.addEventListener("change", onChange);
            return () => query.removeEventListener("change", onChange);
        },
        () => window.matchMedia(PHONE_QUERY).matches,
        () => false,
    );
}

/** The current page without its locale prefix ("/ar/posts/5" -> "/posts/5"). */
const withoutLocale = (pathname: string): string => {
    const segments = pathname.split("/").filter(Boolean);
    const rest = (i18nConfig.locales as string[]).includes(segments[0]) ? segments.slice(1) : segments;
    return `/${rest.join("/")}`;
};

/** A link is current on its own page and on the pages under it ("/posts" for "/posts/5", not "/posts-old"). */
const isCurrent = (current: string, href: string): boolean => current === href || current.startsWith(`${href}/`);

/**
 * Text next to an icon: hidden while the sidebar is thin (30px), shown when it widens - on hover / keyboard focus
 * (desktop, over the page), when it is opened beside the page (desktop), or shown over the page (phones).
 * The nav carries data-sidebar-expanded / data-phone-open, so the names need no state of their own.
 */
function Label({ text }: { text: string }) {
    return (
        <span
            dir="auto"
            className={cn(
                "truncate whitespace-nowrap text-sm font-normal opacity-0 transition-opacity duration-150",
                "min-[651px]:group-hover/sidebar:opacity-100 min-[651px]:group-focus-within/sidebar:opacity-100",
                "min-[651px]:group-data-[sidebar-expanded]/sidebar:opacity-100",
                "max-[650px]:group-data-[phone-open]/sidebar:opacity-100",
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
            className="pointer-events-none absolute inset-e-0.5 top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-red-600 px-0.5 text-[10px] font-medium leading-none text-white"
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
    adminOnly?: boolean;
};

const LINKS: LinkT[] = [
    { key: "favorites", title: "sidebar_favorites", icon: "favorites", href: AppRoutes.favorites },
    { key: "posts", title: "sidebar_posts", icon: "posts", href: AppRoutes.posts },
    { key: "users", title: "sidebar_users", icon: "users", href: AppRoutes.users, adminOnly: false },
    { key: "admin", title: "sidebar_admin", icon: "admin", href: AppRoutes.admin, adminOnly: true },
    { key: "prayer_times", title: "sidebar_prayer_times", icon: "prayer", href: AppRoutes.prayer_times, adminOnly: true },
    { key: "progress_tracker", title: "sidebar_progress_tracker", icon: "progress", href: AppRoutes.progressTracker, adminOnly: true },
];

export function Sidebar({ NotificationsModal, MessagesModal }: SidebarPropsT) {
    const { t } = useTranslation("common");
    const sidebar = useSettingsStore((s) => s.settings.sidebar);
    const setSettings = useSettingsStore((s) => s.setSettings);
    const unreadNotificationsCount = useNotificationsStore((s) => s.unread_notifications_count);
    const unreadMessagesCount = useMessagesStore(selectUnreadTotal);
    const { profile, isAdmin } = useAuth();

    const [openedModal, setOpenedModal] = useState<ModalNameT | null>(null);
    const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
    const [query, setQuery] = useState<string>("");
    /** Desktop: opened with the first button, the sidebar takes its full width beside the page (saved in the settings). */
    const expanded = sidebar.isExpanded;
    const setExpanded = (value: boolean) => setSettings({ param: "sidebar", key: "isExpanded", value });
    /** Phones: the first button shows the names over the page until an item, a tap outside or Escape closes them. */
    const [phoneOpen, setPhoneOpen] = useState<boolean>(false);
    const isPhone = useIsPhone();
    const open = isPhone ? phoneOpen : expanded;
    const navRef = useRef<HTMLElement>(null);
    const current = withoutLocale(usePathname() ?? "/");

    const direction: SidebarDirectionT = sidebar.direction === "right" ? "right" : "left";
    const closeModal = () => setOpenedModal(null);
    const toggleModal = (name: ModalNameT) => setOpenedModal((opened) => (opened === name ? null : name));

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

    useEffect(() => {
        if (!phoneOpen) return;
        const close = () => setPhoneOpen(false);
        const onPointerDown = (event: PointerEvent) => {
            if (!navRef.current?.contains(event.target as Node)) close();
        };
        const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && close();
        document.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [phoneOpen]);

    if (!sidebar.isVisible) return null;

    const actions: ActionT[] = [
        {
            key: "direction",
            title: direction === "left" ? "sidebar_move_right" : "sidebar_move_left",
            icon: `arrow-${direction === "right" ? "left" : "right"}`,
            onClick: () =>
                setSettings({ param: "sidebar", key: "direction", value: direction === "left" ? "right" : "left" }),
        },
        { key: "search", title: "sidebar_search", icon: "search", onClick: () => toggleModal("search") },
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
    ];
    // the visitor's own things, above the page links: a divider separates them from the tools
    const personal: ActionT[] = [
        {
            key: "notifications",
            title: "sidebar_notifications",
            icon: "notifications",
            onClick: () => setOpenedModal("notifications"),
            badge: <Badge count={unreadNotificationsCount} label={t("sidebar_new_notifications")} />,
        },
        {
            key: "messages",
            title: "sidebar_messages",
            icon: "messages",
            onClick: () => setOpenedModal("messages"),
            badge: <Badge count={unreadMessagesCount} label={t("sidebar_new_messages")} />,
        },
    ];

    const renderAction = ({ key, title, icon, onClick, pressed, badge }: ActionT) => (
        <Button
            key={key}
            type="button"
            variant="ghost"
            size="icon"
            className={cn("relative", SIDEBAR_BUTTON_CLASS)}
            onClick={() => {
                setPhoneOpen(false);
                onClick();
            }}
            title={t(title)}
            aria-pressed={pressed}
        >
            <span className="shrink-0"><AppIcon name={icon} className="size-4" /></span>
            <Label text={t(title)} />
            {badge}
        </Button>
    );

    return (
        <>
            <nav
                ref={navRef}
                aria-label={t("sidebar_label")}
                data-phone-open={phoneOpen || undefined}
                // globals.css makes room for the open sidebar on this side of the page (main and footer)
                data-sidebar-expanded={expanded ? direction : undefined}
                className={cn(
                    "group/sidebar fixed top-14 z-101 flex h-[calc(100%-60px)] max-h-full w-[30px] flex-col overflow-y-auto overflow-x-hidden",
                    // thin, it widens over the page on hover (after a short pause: no flicker when the mouse passes by)
                    // or keyboard focus, and the labels stay readable over the page. Never on phones.
                    "transition-[width,box-shadow] duration-200",
                    !expanded && "min-[651px]:hover:w-52 min-[651px]:hover:shadow-xl min-[651px]:hover:delay-200 min-[651px]:focus-within:w-52 min-[651px]:focus-within:shadow-xl",
                    !expanded && "min-[651px]:hover:backdrop-blur-md min-[651px]:focus-within:backdrop-blur-md",
                    // opened: full width beside the page, which makes room for it (globals.css)
                    expanded && "min-[651px]:w-52 min-[651px]:opacity-100",
                    // phones, names shown: wide over the page for a moment
                    phoneOpen && "max-[650px]:w-52 max-[650px]:opacity-100 max-[650px]:shadow-xl max-[650px]:backdrop-blur-md",
                    "rounded-[5px] border border-(--sidebar-margins) bg-(--sidebar-bg) text-(--sidebar-color)",
                    "opacity-(--sidebar-opacity) transition-opacity hover:opacity-100 focus-within:opacity-100",
                    "scrollbar-none [&::-webkit-scrollbar]:hidden",
                    SIDEBAR_POSITION_CLASS[direction],
                )}
            >
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={SIDEBAR_BUTTON_CLASS}
                    onClick={() => (isPhone ? setPhoneOpen(!phoneOpen) : setExpanded(!expanded))}
                    aria-expanded={open}
                    title={t(open ? "sidebar_collapse" : "sidebar_expand")}
                >
                    {open ? <RiMenuFoldLine aria-hidden className="size-4 shrink-0" /> : <RiMenuUnfoldLine aria-hidden className="size-4 shrink-0" />}
                    <Label text={t(open ? "sidebar_collapse" : "sidebar_expand")} />
                </Button>

                {actions.map(renderAction)}
                <div role="separator" className="mx-1.5 my-1 h-px shrink-0 bg-(--sidebar-margins)" />
                {personal.map(renderAction)}

                {LINKS.filter((link) => !link.adminOnly || isAdmin).map(({ key, title, icon, href }) => {
                    const active = isCurrent(current, href);
                    return (
                        <Button
                            key={key}
                            asChild
                            variant="ghost"
                            size="icon"
                            // the page you are on: tinted, with a bar on the edge the names start from
                            className={cn(
                                "relative",
                                SIDEBAR_BUTTON_CLASS,
                                active && "bg-(--sidebar-color)/10",
                                active && "before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-current",
                            )}
                        >
                            <Link href={href} title={t(title)} aria-current={active ? "page" : undefined} onClick={() => setPhoneOpen(false)}>
                                <span className="shrink-0"><AppIcon name={icon} className="size-4" /></span>
                                <Label text={t(title)} />
                            </Link>
                        </Button>
                    );
                })}
            </nav>

            <SearchModal open={openedModal === "search"} onClose={closeModal} query={query} setQuery={setQuery} />
            <ColorsModal open={openedModal === "colors"} onClose={closeModal} onOpenThemes={() => setOpenedModal("themes")} />
            <ThemePresetsModal open={openedModal === "themes"} onClose={closeModal} onOpenAdvanced={() => setOpenedModal("colors")} />
            <SettingsModal open={openedModal === "settings"} onClose={closeModal} />
            {NotificationsModal && <NotificationsModal open={openedModal === "notifications"} onClose={closeModal} />}
            {MessagesModal && <MessagesModal open={openedModal === "messages"} onClose={closeModal} />}
            <LanguageModal open={openedModal === "language"} onClose={closeModal} />
        </>
    );
}
