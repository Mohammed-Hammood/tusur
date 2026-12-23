"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiBookOpenLine } from "react-icons/ri"
import { AppRoutes } from "@/shared/routes"
import { baseName, digitList, isNamedBase, placeValues } from "../lib"
import type { BaseConverterT } from "../hooks"

type Props = { converter: BaseConverterT }

/** The article that explains the bases at length. */
const BASES_ARTICLE = AppRoutes.article({ article_id: 76, article_slug: "number-bases-explained-binary-octal-decimal-hexadecimal-base32-base64-and-more" })

/** What each shown base is: its name, digits, place values and where it is used. */
export function BaseAbout({ converter: c }: Props) {
    const { t } = useTranslation()
    return (
        <section className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground" aria-labelledby="base-about-title">
            <div className="flex flex-col gap-0.5">
                <h2 id="base-about-title" className="text-sm font-medium">{t("about_title")}</h2>
                <p className="text-xs text-muted-foreground">{t("about_hint")}</p>
            </div>
            <ul className="flex flex-col gap-2">
                {c.bases.map(base => (
                    <li key={base} className="flex flex-col gap-1.5 rounded-md border p-3">
                        <h3 className="flex flex-wrap items-baseline gap-x-2 font-semibold">
                            <span>{t("base_n", { n: base })}</span>
                            {isNamedBase(base) && <span className="text-sm font-normal text-muted-foreground">{baseName(t, base)}</span>}
                        </h3>
                        <p className="text-sm leading-relaxed">
                            {isNamedBase(base) ? t(`base_about_${base}`) : t("base_about_generic", { n: base })}
                        </p>
                        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                            <dt className="text-muted-foreground">{t("about_digits", { n: base })}</dt>
                            <dd dir="ltr" className="break-all font-mono [direction:ltr] text-start">{digitList(base)}</dd>
                            <dt className="text-muted-foreground">{t("about_places")}</dt>
                            <dd dir="ltr" className="break-all font-mono [direction:ltr] text-start">{placeValues(base).join(", ")}, …</dd>
                        </dl>
                    </li>
                ))}
            </ul>
            <Link href={BASES_ARTICLE} className="flex w-fit items-center gap-1.5 text-sm underline-offset-4 hover:underline">
                <RiBookOpenLine aria-hidden className="size-4" />
                {t("about_article")}
            </Link>
        </section>
    )
}
