import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next/initReactI18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import i18nConfig from './i18n-config';
import type i18nextT from 'i18next';


/**
 * Namespaces that are always loaded, whatever the page asks for.
 * "apps" holds the app titles/descriptions that the header, the footer and the
 * path bar show on every page (they live outside the page's own provider).
 * "auth" holds the login/register modal texts, because that modal can be opened from the header
 * and from any page's "login is required" card.
 * "feedback" holds the rating card shown under articles (and other objects).
 * "image-selector" holds the texts of the image picker, which many modals open.
 * "random-characters" holds the texts of the "type the characters to confirm" box of the delete modals.
 * "common" holds the shared texts, incl. the colors modal and its color names, which the sidebar opens on every page.
 * "messages" holds the texts of the chats modal, which the sidebar and the profiles open on every page.
 * "notifications" holds the texts of the notifications modal, which the sidebar opens on every page.
 * They are added AFTER the page's namespaces, so the page's default namespace stays the first one.
 */
export const ALWAYS_LOADED_NAMESPACES = ['apps', 'auth', 'feedback', 'image-selector', 'random-characters', 'common', 'messages', 'notifications'];

export async function initTranslations(
    locale: LocaleT,
    namespaces: string[],
    i18n?: typeof i18nextT,
    resources?: any
) {
    const allNamespaces = Array.from(new Set([...namespaces, ...ALWAYS_LOADED_NAMESPACES]));
    let i18nInstance: typeof i18nextT = i18n ?? createInstance();
    i18nInstance.use(initReactI18next);

    if (!resources) {
        i18nInstance.use(
            resourcesToBackend(
                (language: string, namespace: string) =>
                    import(`public/locales/${language}/${namespace}.json`)
            )
        );
    }

    await i18nInstance.init({
        lng: locale,
        resources,
        fallbackLng: i18nConfig.defaultLocale,
        supportedLngs: i18nConfig.locales,
        defaultNS: namespaces[0],
        fallbackNS: 'common',
        ns: allNamespaces,
        interpolation: { escapeValue: false }, // React already escapes
        preload: resources ? [] : i18nConfig.locales,
    });

    return {
        i18n: i18nInstance,
        resources: i18nInstance.services.resourceStore.data,
        t: i18nInstance.t,
    };
}
