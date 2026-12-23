import type { Metadata } from "next"
import { Apps } from "@/shared/constants/apps-list"
import { initTranslations } from "@/shared/i18n"
import { pageAlternates } from "./site-url"

/** The mini-app an address belongs to, by its first segment ("/currency-converter/USD-EUR" -> the currency converter). */
const appOf = (path: string) => {
    const segment = path.split("/")[1]
    return Apps.find((app) => app.path.split("/")[1] === segment)
}

/**
 * A mini-app's metadata, for the `generateMetadata` of its layout (or of its page when it has no layout):
 * - its title and description in the page's language, from apps.json (the names the apps page and footer show);
 * - the title as a template, so its own pages keep "… | World Of Technology" (a plain title would stop the
 *   root layout's template from reaching them);
 * - its own canonical address in every language (or it inherits the home page's from the root layout).
 * `path` is the page's address without the language: "/calculator", "/currency-converter/USD-EUR".
 */
export async function appMetadata(locale: string, path: string): Promise<Metadata> {
    const { t } = await initTranslations(locale as LocaleT, ["apps", "common"])
    const app = appOf(path)
    const alternates = pageAlternates(locale, path)
    if (!app) return { alternates }
    return {
        title: { default: t(app.title), template: `%s | ${t("site_title", { ns: "common" })}` },
        description: t(app.description),
        alternates,
    }
}
