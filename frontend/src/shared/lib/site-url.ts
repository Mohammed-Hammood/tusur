import i18nConfig from "@/shared/i18n/i18n-config";

/**
 * Public address of the site (for absolute Open Graph / canonical URLs). Set PUBLIC_SITE_URL in production.
 * "example.com" is read as "https://example.com"; a value that is still not a URL falls back to localhost
 * (a wrong value must never break the rendering of every page).
 */
export const toSiteUrl = (value: string | undefined): URL => {
    const raw = (value ?? "").trim();
    if (!raw) return new URL("http://localhost:3000");
    try {
        return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    } catch {
        console.error(`PUBLIC_SITE_URL is not a valid URL: "${raw}"`);
        return new URL("http://localhost:3000");
    }
};
/** The site's address on the server (PUBLIC_SITE_URL is not sent to browsers). */
export const SITE_URL = toSiteUrl(process.env.PUBLIC_SITE_URL);

/** A path in a language: no prefix in the default language ("/hadith"), "/ar/hadith" in the others. */
export const localizedPath = (locale: string, path: string): string =>
    locale === i18nConfig.defaultLocale ? path : `/${locale}${path}`

/**
 * A page's `alternates` metadata: its own canonical address and its address in every language. Each page must set
 * it, or it inherits the home page's, and search engines then take it for a copy of the home page.
 */
export const pageAlternates = (locale: string, path: string) => ({
    canonical: localizedPath(locale, path),
    languages: {
        ...Object.fromEntries(i18nConfig.locales.map((item) => [item, localizedPath(item, path)])),
        "x-default": path,
    },
})

/**
 * An article's own address: in the language it is written in ("/ar/articles/12/slug" for an Arabic one), since its
 * text is the same whatever language the site is shown in.
 */
export const articlePath = (article: { id: number | string; slug?: string; language: string }): string =>
    localizedPath(article.language, `/articles/${article.id}/${encodeURIComponent(article.slug || "article")}`)

/**
 * A sitemap entry for a page that exists in every language: its address in the default language ("/hadith"),
 * with its address in each language ("/ar/hadith"...) as alternates.
 */
export const sitemapEntry = (path: string) => {
    const at = (locale: string) => new URL(localizedPath(locale, path), SITE_URL).href
    return {
        url: at(i18nConfig.defaultLocale),
        alternates: { languages: Object.fromEntries(i18nConfig.locales.map((locale) => [locale, at(locale)])) },
    }
}

/**
 * The sitemap of a mini-app whose pages need no data: its pages, the first (the app's own page) marked as the
 * most important. Used by app/sitemaps/<mini-app>/sitemap.ts of the tools, games and other one-page apps.
 */
export const appSitemap = (...paths: string[]) =>
    paths.map((path, index) => (index === 0 ? { ...sitemapEntry(path), priority: 0.8 } : sitemapEntry(path)))
