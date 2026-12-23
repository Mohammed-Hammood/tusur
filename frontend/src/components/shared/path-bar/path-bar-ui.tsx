"use client"
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { RiArrowRightSLine, RiHome4Fill } from "react-icons/ri";
import { useSettingsStore } from "@/shared/store/settingsStore";
import { Apps } from "@/shared/constants/apps-list";
import { AppRoutes } from "@/shared/routes";
import { cn } from "@/shared/lib/cn";
// eslint-disable-next-line no-restricted-imports
import { useAppsTranslation } from "@/components/apps/hooks";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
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

// No bar: each crumb is a small card in the theme's card colors (`bg-card`, `border-border`, `text-card-foreground`),
// like the pagination buttons. The chevron between two crumbs is inside the next chip, so nothing is drawn on the page
// background (its text color does not follow the visitor's colors).
const CHIP = "flex h-8 min-w-0 items-center gap-1 rounded-md border border-border bg-card px-2 text-sm text-card-foreground"
const LINK_CHIP = cn(CHIP, "transition-colors hover:border-card-foreground focus-within:ring-2 focus-within:ring-ring")
const linkClass = "truncate rounded-sm focus-visible:outline-hidden";
const Chevron = () => <RiArrowRightSLine aria-hidden className="size-4 shrink-0 opacity-60 rtl:-scale-x-100" />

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
        <Breadcrumb aria-label={tc("breadcrumb")} className="w-full select-none">
            <BreadcrumbList className="flex-nowrap gap-1.5 text-card-foreground sm:gap-1.5">
                <BreadcrumbItem className={cn(LINK_CHIP, "shrink-0")}>
                    <BreadcrumbLink asChild>
                        <Link href={AppRoutes.home} className={cn(linkClass, "flex items-center gap-1.5 text-card-foreground hover:text-card-foreground")}>
                            <span className="max-[600px]:sr-only">{tc("nav_home")}</span>
                            <RiHome4Fill aria-hidden className="hidden size-4 max-[600px]:block" />
                        </Link>
                    </BreadcrumbLink>
                </BreadcrumbItem>

                {crumbs.map((crumb, index) => {
                    const label = crumb.label
                    const isCurrent = index === lastIndex
                    const isLink = !!crumb.path && !isCurrent

                    return (
                        <BreadcrumbItem key={`${crumb.path}-${crumb.label}`} className={cn(isLink ? LINK_CHIP : CHIP, isCurrent ? "min-w-0" : "max-w-[40%] shrink")}>
                            {currentApp && index === 0 ? (
                                // the chevron after "Home" opens the list of apps
                                <Popover>
                                    <PopoverTrigger
                                        aria-label={tApps("apps_menu_label")}
                                        className="-ms-1 flex size-6 shrink-0 items-center justify-center rounded-sm bg-transparent text-card-foreground hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-[color-mix(in_srgb,currentColor_12%,transparent)]"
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
                                                                "block rounded-sm px-2 py-1.5 text-start text-sm hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-hidden",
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
                            ) : (
                                <Chevron />
                            )}

                            {isLink ? (
                                <BreadcrumbLink asChild>
                                    <Link href={crumb.path} title={label} className={cn(linkClass, "text-card-foreground hover:text-card-foreground")}>{label}</Link>
                                </BreadcrumbLink>
                            ) : (
                                <BreadcrumbPage title={label} className="truncate font-medium text-card-foreground">{label}</BreadcrumbPage>
                            )}
                        </BreadcrumbItem>
                    )
                })}
            </BreadcrumbList>
        </Breadcrumb>
    )
}
