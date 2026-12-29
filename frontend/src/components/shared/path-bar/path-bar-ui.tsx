"use client"
import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { RiArrowRightSLine, RiHome4Fill } from "react-icons/ri";
import { useSettingsStore } from "@/shared/store/settingsStore";
import { Apps } from "@/shared/constants/appsList";
import { AppRoutes } from "@/shared/routes";
import { cn } from "@/shared/lib/cn";
import { useAppsTranslation } from "@/components/shared/hooks/useAppsTranslation";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/shared/shadcn-ui/breadcrumb";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/shared/shadcn-ui/popover";

type SubPathsTypes = {
    /** Label of the crumb (an i18n key or free text). */
    title: string;
    /** Link of the crumb. Leave it empty for the page you are on. */
    path: string;
}
type Props = {
    subPaths?: SubPathsTypes[];
}

const LOCALES = ["en", "ar", "ru", "fa", "es"];

/** Matches whole path segments (so "/books-store" is not "/books") and ignores the locale prefix. */
const findAppIndex = (pathname: string): number => {
    const segments = pathname.split("/").filter(Boolean);
    const withoutLocale = LOCALES.includes(segments[0]) ? segments.slice(1) : segments;
    const current = `/${withoutLocale.join("/")}`;
    return Apps.findIndex(({ path }) => current === path || current.startsWith(`${path}/`));
}

const linkClass = "truncate rounded-sm px-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Home > [apps menu] current app > ...subPaths. The last crumb is the page you are on, so it is not a link. */
export const PathBar: React.FC<Props> = ({ subPaths = [] }: Props): JSX.Element | null => {
    const pathname = usePathname()
    // Only subscribe to the flag we need, so unrelated settings changes don't re-render the bar.
    const isVisible = useSettingsStore((s) => s.settings.pathBar.isVisible)
    const { t } = useTranslation();
    const { t: tc } = useTranslation("common");
    const { t: tApps, appTitle } = useAppsTranslation();

    if (!isVisible) return null;

    // Titles can be free text (a movie title, ...): ":" and "." must not be read as i18n separators.
    const translate = (text: string): string => t(text, { nsSeparator: false, keySeparator: false, defaultValue: text });

    const appIndex = findAppIndex(pathname)
    const currentApp = appIndex === -1 ? undefined : Apps[appIndex]

    // The app crumb is translated from apps.json; page crumbs are free text / i18n keys of the page.
    const crumbs = [
        ...(currentApp ? [{ label: appTitle(currentApp), path: currentApp.path }] : []),
        ...subPaths.map(({ title, path }) => ({ label: translate(title), path })),
    ]
    const lastIndex = crumbs.length - 1

    return (
        <Breadcrumb
            aria-label={tc("breadcrumb")}
            className="min-h-10 w-full select-none rounded-[5px] border border-[var(--main-color)] bg-card px-2.5 py-[5px] text-card-foreground"
        >
            <BreadcrumbList className="flex-nowrap gap-1 text-card-foreground sm:gap-1">
                <BreadcrumbItem className="shrink-0">
                    <BreadcrumbLink asChild>
                        <Link href={AppRoutes.home} className={cn(linkClass, "flex items-center gap-1.5")}>
                            <span className="max-[600px]:sr-only">{tc("nav_home")}</span>
                            <RiHome4Fill aria-hidden className="hidden size-4 max-[600px]:block" />
                        </Link>
                    </BreadcrumbLink>
                </BreadcrumbItem>

                {crumbs.map((crumb, index) => {
                    const label = crumb.label
                    const isCurrent = index === lastIndex

                    return (
                        <Fragment key={`${crumb.path}-${crumb.label}`}>
                            {currentApp && index === 0 ? (
                                <BreadcrumbItem>
                                    <Popover>
                                        <PopoverTrigger
                                            aria-label={tApps("apps_menu_label")}
                                            className="flex size-6 items-center justify-center rounded-sm hover:bg-[var(--main-color2)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-[var(--main-color2)] data-[state=open]:text-white"
                                        >
                                            <RiArrowRightSLine aria-hidden className="size-4 rtl:-scale-x-100" />
                                        </PopoverTrigger>
                                        <PopoverContent align="start" sideOffset={8} className="max-h-[60vh] w-auto min-w-40 overflow-y-auto p-1">
                                            <ul className="flex flex-col">
                                                {Apps.map((app) => (
                                                    <li key={app.id}>
                                                        <PopoverClose asChild>
                                                            <Link
                                                                href={app.path}
                                                                aria-current={app.id === currentApp.id ? "page" : undefined}
                                                                className={cn(
                                                                    "block rounded-sm px-2 py-1.5 text-start text-sm hover:bg-[var(--main-color)] hover:text-white focus-visible:bg-[var(--main-color)] focus-visible:text-white focus-visible:outline-none",
                                                                    app.id === currentApp.id && "font-medium",
                                                                )}
                                                            >
                                                                {appTitle(app)}
                                                            </Link>
                                                        </PopoverClose>
                                                    </li>
                                                ))}
                                            </ul>
                                        </PopoverContent>
                                    </Popover>
                                </BreadcrumbItem>
                            ) : (
                                <BreadcrumbSeparator />
                            )}

                            <BreadcrumbItem className="min-w-0">
                                {crumb.path && !isCurrent ? (
                                    <BreadcrumbLink asChild>
                                        <Link href={crumb.path} title={label} className={linkClass}>{label}</Link>
                                    </BreadcrumbLink>
                                ) : (
                                    <BreadcrumbPage title={label} className="truncate px-1 font-medium text-card-foreground">{label}</BreadcrumbPage>
                                )}
                            </BreadcrumbItem>
                        </Fragment>
                    )
                })}
            </BreadcrumbList>
        </Breadcrumb>
    )
}
