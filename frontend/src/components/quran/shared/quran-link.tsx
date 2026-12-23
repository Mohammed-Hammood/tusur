"use client";

import NextLink from "next/link";
import { useTranslation } from "react-i18next";
import i18nConfig from "@/shared/i18n";

/**
 * next/link that keeps the current language. The router only omits the locale
 * prefix for the default language, so "/quran/search" would otherwise drop a
 * Russian/Persian/Arabic user back to English.
 */
export function QuranLink({ href, ...props }: React.ComponentProps<typeof NextLink>) {
  const { i18n } = useTranslation();
  const lang = i18n.language as LocaleT;
  const needsPrefix =
    typeof href === "string" &&
    href.startsWith("/") &&
    lang !== i18nConfig.defaultLocale &&
    i18nConfig.locales.includes(lang);
  return <NextLink href={needsPrefix ? `/${lang}${href}` : href} {...props} />;
}
