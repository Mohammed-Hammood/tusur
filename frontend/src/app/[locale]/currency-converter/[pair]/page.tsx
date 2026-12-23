"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useParams } from "next/navigation"
import { useTranslation } from "react-i18next"
import {
    CurrencyConverterHistory,
    CurrencyConverterPopular,
    CurrencyConverterResult,
    CurrencyConverterSettings,
    useCurrencyConverter,
} from "@/components/currency-converter"
import { PathBar } from "@/components/shared/path-bar"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

/**
 * Currency converter (free rates API, see components/currency-converter/lib/currency.ts).
 * Side column (title, settings, recent actions) | result and popular currencies.
 * On small screens the side column is stacked above the result. The address is /currency-converter/USD-EUR.
 */
export default function CurrencyConverterPage() {
    const { t } = useTranslation("currency-converter")
    const { pair } = useParams<{ pair: string }>()
    const converter = useCurrencyConverter(pair)

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="currency">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <CurrencyConverterSettings converter={converter} />
                    <CurrencyConverterHistory converter={converter} />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <CurrencyConverterResult converter={converter} />
                    <CurrencyConverterPopular converter={converter} />
                </section>
            </SideLayout>
        </main>
    )
}
