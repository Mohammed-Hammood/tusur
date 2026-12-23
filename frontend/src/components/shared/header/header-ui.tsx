"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useSettingsStore } from '@/shared/store';
// zustand: actions accessed via store hook
import { useAuth } from "@/components/shared/hooks";
import { useAppsTranslation } from "@/components/apps";
import { useAuthModals } from "@/components/shared/auth-modals";
import { RiArrowDownSFill, RiArrowUpSFill, RiGlobalLine, RiLoginBoxLine, RiLogoutBoxRLine, RiMenu3Line, RiMenuLine, RiSettings3Fill, RiToolsFill, RiUser3Fill } from "react-icons/ri";
import { AppIcon } from "@/components/shared/icons";
import { Loader } from "@/components/shared/loaders";
import { Apps } from "@/shared/constants";
import { AppRoutes } from "@/shared/routes";
import { cn } from "@/shared/lib/cn";


/**
 * Every button of the header (links, buttons, the profile picture).
 * The colors come from the header settings (the classes of the <header> element), so they are inherited.
 */
const BUTTON = cn(
    // white text on hover, over the moving rainbow background; icons follow the text color
    "flex h-full min-w-[30px] cursor-pointer select-none items-center justify-center gap-[5px]",
    "border-0 bg-inherit px-5 text-inherit no-underline opacity-[inherit]",
    "hover:animate-header-buttons hover:text-white active:translate-x-px active:translate-y-px",
    `max-[880px]:min-h-[50px] max-[880px]:w-full max-[880px]:p-[10px]`,
);
/** Buttons of the left part keep the 50px height on mobile; the burger and the sidebar toggle stay narrow. */
const LEFT_BUTTON = `max-[880px]:h-[50px] max-[880px]:w-full max-[880px]:p-0`;
const NARROW = `max-[880px]:max-w-[60px]`;

const DROPDOWN_LINK = cn(
    "flex w-full cursor-pointer items-center justify-start gap-[10px] px-[15px] py-[10px] text-inherit no-underline",
    "text-sm max-[600px]:text-xs",
    "hover:bg-[lightgray] hover:text-black",
);

/** Room kept free in the desktop header, so the last link never touches the edge (px). */
const HEADER_SAFETY_PX = 8;

export const Header = (): JSX.Element => {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const { sidebar } = useSettingsStore((s) => s.settings);
    const { setSettings } = useSettingsStore();
    const { isAdmin, profile, isAuthenticated, isLoading } = useAuth()
    const { openAuth, openLogout } = useAuthModals()

    const { t, i18n } = useTranslation("common")
    const { appTitle } = useAppsTranslation()


    const sidebarToggle = (): void => {
        const value = !sidebar.isVisible
        setSettings({ param: "sidebar", key: "isVisible", value })
    }


    useEffect(() => {

        const headerCloser = (e: MouseEvent) => {
            const header = document.getElementById("HeaderHeader00_nav") as HTMLElement;
            const el = e.target as HTMLElement;
            //to close the header when user clicks outside the header and header is opened
            if (isOpen && !header.isEqualNode(el) && !header.contains(el)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('click', headerCloser);
        return () => {
            document.removeEventListener("click", headerCloser)

        }
    }, [isOpen, setIsOpen]);

    const visibleApps = Apps.filter(item => item.is_public || isAdmin);

    // --- Desktop: as many apps as fit in the header, the others are hidden from the end (all of them are behind "Others") ---
    const headerRef = useRef<HTMLElement>(null);
    const leftRef = useRef<HTMLDivElement>(null);
    const navRef = useRef<HTMLDivElement>(null);
    const [fittingApps, setFittingApps] = useState<number>(visibleApps.length);

    useLayoutEffect(() => {
        const headerEl = headerRef.current;
        const left = leftRef.current;
        const nav = navRef.current;
        if (!headerEl || !left || !nav) return;
        const fit = () => {
            // the mobile menu lists every app (none of them may stay aria-hidden there)
            if (window.innerWidth <= 880) return setFittingApps(visibleApps.length);
            // hidden links are out of the flow but still rendered, so every width can be measured
            const links = [...nav.querySelectorAll<HTMLElement>("[data-header-app]")];
            const fixed = [...nav.children]
                .filter((el) => !(el as HTMLElement).dataset.headerApp && getComputedStyle(el).position !== "absolute")
                .reduce((sum, el) => sum + (el as HTMLElement).offsetWidth, 0);
            let room = headerEl.clientWidth - left.offsetWidth - fixed - HEADER_SAFETY_PX;
            let count = 0;
            for (const link of links) {
                if (link.offsetWidth > room) break;
                room -= link.offsetWidth;
                count += 1;
            }
            setFittingApps((current) => (current === count ? current : count));
        };
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(headerEl);
        // the widths change when the web fonts are ready
        void document.fonts?.ready.then(fit);
        return () => observer.disconnect();
    }, [i18n.language, isAuthenticated, isLoading, visibleApps.length]);

    return (
        <>
            <header
                ref={headerRef}
                id="HeaderHeader00_nav"
                className={cn(
                    // the visitor's header colors (ThemeVariables)
                    "bg-(--header-bg) text-(--header-color) opacity-(--header-opacity) border-y border-(--header-margins)",
                    "fixed left-0 top-0 z-102 flex h-[50px] w-full justify-between hover:opacity-100",
                    `max-[880px]:flex-col max-[880px]:overflow-hidden max-[880px]:text-[11px]`,
                    // the header colors are the visitor's (often translucent): blur the page behind the open menu so it stays readable
                    isOpen && `max-[880px]:h-auto max-[880px]:backdrop-blur-md`,
                )}
            >
                <div ref={leftRef} className={`flex h-full shrink-0 items-center justify-center bg-transparent max-[880px]:min-h-[50px] max-[880px]:w-full max-[880px]:justify-between`}>
                    <div
                        className={cn(BUTTON, LEFT_BUTTON, NARROW)}
                        onClick={() => { setIsOpen(false); sidebarToggle(); }}
                        title={t(sidebar.isVisible ? "header_hide_sidebar" : "header_show_sidebar")}
                    >
                        {sidebar.isVisible ? <RiArrowDownSFill aria-hidden className="size-3.5" /> : <RiArrowUpSFill aria-hidden className="size-3.5" />}
                    </div>
                    <Link onClick={() => setIsOpen(false)} className={cn(BUTTON, LEFT_BUTTON, `max-[880px]:p-[5px]`)} href={AppRoutes.home} id="HeaderLogo">
                        <RiGlobalLine aria-hidden className="size-4" />
                        <span className={`text-base max-[880px]:text-[15px]`}>{t("site_title")}</span>
                    </Link>
                    <button
                        className={cn(BUTTON, LEFT_BUTTON, NARROW, "hidden max-[880px]:flex")}
                        type="button"
                        aria-label={t("header_menu")}
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(state => !state)}
                    >
                        {isOpen ? <RiMenu3Line aria-hidden className="size-4" /> : <RiMenuLine aria-hidden className="size-4" />}
                    </button>
                </div>
                <div
                    ref={navRef}
                    className={cn(
                        "relative flex h-full min-w-0 items-center justify-end bg-transparent",
                        // mobile: the whole list of apps, scrollable when it is taller than the screen
                        "max-[880px]:h-auto max-[880px]:max-h-[calc(100dvh-51px)] max-[880px]:w-full max-[880px]:flex-col max-[880px]:justify-start max-[880px]:overflow-y-auto",
                        // slides in from the start side: left in LTR, right in RTL
                        isOpen && "max-[880px]:animate-header-menu-in [--header-menu-from:-100%] rtl:[--header-menu-from:100%]",
                    )}
                >
                    {visibleApps.map((app, index) => {
                        const overflows = index >= fittingApps;
                        return (
                        <Link
                            href={app.path}
                            onClick={() => setIsOpen(false)}
                            data-header-app
                            // desktop: an app that does not fit is taken out of the flow and hidden (still measurable);
                            // the mobile menu shows all of them
                            className={cn(
                                BUTTON,
                                "shrink-0 whitespace-nowrap",
                                overflows && "min-[881px]:pointer-events-none min-[881px]:invisible min-[881px]:absolute min-[881px]:inset-s-0 min-[881px]:top-0",
                            )}
                            aria-hidden={overflows ? true : undefined}
                            tabIndex={overflows ? -1 : undefined}
                            key={app.id}
                        >
                            {app.icon ?
                                <AppIcon name={app.icon} className="size-4" />
                                : null}
                            <span>{appTitle(app)}</span>
                        </Link>
                        );
                    })}
                    <Link
                        href={AppRoutes.apps}
                        onClick={() => setIsOpen(false)}
                        className={cn(BUTTON, "shrink-0")}
                    >
                        <RiToolsFill aria-hidden className="size-4" />
                        <span>{t("header_others")}</span>
                    </Link>
                    {isAuthenticated && profile ? <>
                        {/* "peer": the dropdown below opens while this picture is hovered/focused */}
                        <div className={cn(BUTTON, "peer")}>
                            <span className="flex size-[30px] items-center justify-center overflow-hidden rounded-full text-sm text-white">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img className="size-[30px] max-w-none object-cover" src={profile.image.cdn} alt={""} />
                            </span>
                        </div>
                        <div
                            className={cn(
                                // the header colors, fully opaque so the menu is readable over the page
                                "bg-(--header-bg) text-(--header-color) opacity-100",
                                "hidden peer-hover:flex peer-focus:flex hover:flex",
                                "absolute top-[40px] h-auto min-w-[80px] select-none flex-col items-center justify-center overflow-hidden rounded-md",
                                "border border-[rgba(211,211,211,0.5)] shadow-[0_0_10px_#ffffff]",
                                "inset-e-9", // the end of the reading direction: `dir` flips it for Arabic and Persian
                                `max-[880px]:static max-[880px]:w-full max-[880px]:rounded-none`,
                            )}
                        >
                            <Link onClick={() => setIsOpen(false)} className={DROPDOWN_LINK} href={AppRoutes.myProfile} title={t("header_profile")}>
                                <RiUser3Fill aria-hidden className="size-4" />
                                <span>{t("header_profile")}</span>
                            </Link>
                            <Link onClick={() => setIsOpen(false)} className={DROPDOWN_LINK} href={AppRoutes.profileSettings} title={t("header_settings")}>
                                <RiSettings3Fill aria-hidden className="size-4" />
                                <span>{t("header_settings")}</span>
                            </Link>
                            <div className={DROPDOWN_LINK} title={t("header_logout")} onClick={openLogout}>
                                <RiLogoutBoxRLine aria-hidden className="size-4" />
                                <span>{t("header_logout")}</span>
                            </div>
                        </div>
                    </> : <>
                        {isLoading ?
                            <span className={BUTTON}> <Loader size={30} borderWidth={3} /> </span> :
                            <div className={BUTTON} title={t("header_login")} onClick={openAuth}>
                                <RiLoginBoxLine aria-hidden className="size-4" />
                            </div>
                        }
                    </>}
                </div>
            </header >
        </>
    )
}
