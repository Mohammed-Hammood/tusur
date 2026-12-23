"use client";

import { usePathname } from "next/navigation";
import { Bookmark, List, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";
import { useSavedData } from "@/components/shared/hooks";
import { QuranLink as Link } from "../shared";
import { useBookmarksStore } from "../store";

const NAV_LINKS = [
  { href: AppRoutes.quran, key: "nav.surahs", icon: List },
  { href: AppRoutes.quran_search, key: "nav.search", icon: Search },
  { href: AppRoutes.quran_bookmarks, key: "nav.bookmarks", icon: Bookmark },
] as const;

/** Strips the locale prefix ("/ar/quran/x" -> "/quran/x") so active links work in every language. */
function stripLocale(pathname: string) {
  return pathname.replace(/^\/(en|ar|ru|fa)(?=\/|$)/, "") || "/";
}

export function QuranNav() {
  const { t } = useTranslation();
  const pathname = stripLocale(usePathname());
  const hydrated = useSavedData(useBookmarksStore);
  const count = useBookmarksStore((s) => s.bookmarks.length);

  return (
    <nav className="flex items-center gap-1" aria-label={t("nav.main")}>
      {NAV_LINKS.map(({ href, key, icon: Icon }) => {
        const active =
          href === AppRoutes.quran
            ? pathname === href || pathname.startsWith(`${href}/surah`)
            : pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
              // inside the themed top bar: the current page is filled, the others follow the card's text color
              active ? "bg-primary text-primary-foreground" : "text-inherit opacity-70 hover:opacity-100",
            )}
          >
            <Icon className="size-4" />
            <span className="hidden sm:inline">{t(key)}</span>
            {href === AppRoutes.quran_bookmarks && hydrated && count > 0 && (
              <span className={cn("rounded-full px-1.5 text-[10px] leading-4", active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground")}>
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
