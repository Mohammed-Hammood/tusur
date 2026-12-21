/** Flags of the site's languages, in public/icons/flags (react-icons has no flags). */
export const FLAGS = {
    "united-kingdom": "/icons/flags/united-kingdom.svg",
    spain: "/icons/flags/spain.svg",
    russia: "/icons/flags/russia.svg",
    iran: "/icons/flags/iran.svg",
    iraq: "/icons/flags/iraq.svg",
} as const;

export type FlagName = keyof typeof FLAGS;

/** The flag shown for each language of the site. */
export const LOCALE_FLAGS: Record<LocaleT, FlagName> = {
    en: "united-kingdom",
    ar: "iraq",
    fa: "iran",
    ru: "russia",
    es: "spain",
};

type Props = {
    name: FlagName;
    className?: string;
};

/** A flag image. Decorative (alt=""): the language name is always written next to it. */
export function Flag({ name, className }: Props) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={FLAGS[name]} alt="" aria-hidden className={className} loading="lazy" draggable={false} />;
}
