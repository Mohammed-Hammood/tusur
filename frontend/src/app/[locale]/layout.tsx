import i18nConfig, { initTranslations } from "@/shared/i18n";
import { dir } from "i18next";
import Providers from "./_providers";
import { QuranPlayerHost } from "@/app/[locale]/_providers/quran-player-host";
import { PinnedTaskHost } from "@/app/[locale]/_providers/pinned-task-host";
import type { Metadata, Viewport } from "next";
import "react-toastify/dist/ReactToastify.css";
import "@/styles/globals.css";
import { SITE_URL } from "@/shared/lib/site-url";

const SHARE_IMAGE = "https://bookmarkos.s3.amazonaws.com/uploads/files/6ee16518-404b-415b-8a53-c5093c53a7c8/some.png";

/** Open Graph locale of every site language. */
const OG_LOCALES: Record<LocaleT, string> = { en: "en_US", ar: "ar_IQ", fa: "fa_IR", ru: "ru_RU", es: "es_ES" };

/** The default language has no prefix in the URL ("/"), the others do ("/ar"). */
const localePath = (locale: LocaleT): string => (locale === i18nConfig.defaultLocale ? "/" : `/${locale}`);

/** Next types route params as plain strings: keep only the languages the site supports. */
const toLocale = (value: string): LocaleT =>
	(i18nConfig.locales as string[]).includes(value) ? (value as LocaleT) : i18nConfig.defaultLocale;

type LayoutParamsT = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LayoutParamsT): Promise<Metadata> {
	const locale = toLocale((await params).locale);
	const { t } = await initTranslations(locale, ["common"]);
	const title = t("site_title");
	const description = t("site_description");

	return {
		metadataBase: SITE_URL,
		applicationName: title,
		// child pages set their own title ("The Matrix") and get "The Matrix | World Of Technology"
		title: { default: title, template: `%s | ${title}` },
		description,
		keywords: ["IT", "technology", "tools", "articles", "books", "movies", "games", "calculator", "HTML compiler", "currency converter", "Quran", "prayer times"],
		manifest: "/files/manifest.json",
		icons: {
			icon: [{ url: "/icons/favicon.svg", type: "image/svg+xml" }],
			apple: [{ url: "/icons/icon-192x192.png", sizes: "192x192" }],
		},
		alternates: {
			canonical: localePath(locale),
			languages: {
				...Object.fromEntries(i18nConfig.locales.map((item) => [item, localePath(item)])),
				"x-default": "/",
			},
		},
		openGraph: {
			type: "website",
			siteName: title,
			title,
			description,
			url: localePath(locale),
			locale: OG_LOCALES[locale],
			alternateLocale: i18nConfig.locales.filter((item) => item !== locale).map((item) => OG_LOCALES[item]),
			images: [{ url: SHARE_IMAGE, alt: title }],
		},
		twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
		appleWebApp: { capable: true, title, statusBarStyle: "black-translucent" },
		formatDetection: { telephone: false, email: false, address: false },
		robots: { index: true, follow: true },
	};
}

export function generateStaticParams() {
	return i18nConfig.locales.map(locale => ({ locale }));
}

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	// the color of the header
	themeColor: "#000000",
};

export default async function RootLayout(props: Readonly<{ children: React.ReactNode } & LayoutParamsT>) {
    const locale = toLocale((await props.params).locale);
    const { children } = props;

    return (
		<html lang={locale} dir={dir(locale)}>
			<body className={''} suppressHydrationWarning>
				<Providers locale={locale}>
					<div style={{marginTop:"50px"}}>
						{children}
					</div>
					<PinnedTaskHost locale={locale} />
					<QuranPlayerHost locale={locale} />
				</Providers>
			</body>
		</html>
	);
}
