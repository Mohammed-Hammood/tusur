"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useTranslation } from "react-i18next"
import {
    BaseAbout,
    BaseRows,
    BaseSettings,
    BaseSteps,
    TextEncodingCard,
    useBaseConverter,
} from "@/components/base-converter"
import { PathBar } from "@/components/shared/path-bar"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"

/**
 * Number base converter: a number typed in any base from 2 to 36 is shown at once in every other base (so it
 * converts both ways), with the steps of the conversion and what each base is. A second tab encodes text
 * as Base64, Base64URL, Base32 or hex and decodes it back. Everything runs in the browser, also offline.
 */
export default function BaseConverterPage() {
    const { t } = useTranslation()
    const converter = useBaseConverter()

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="number-base">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <BaseSettings converter={converter} />
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[900px] min-w-0 flex-col gap-3">
                    <Tabs defaultValue="numbers" className="flex flex-col gap-3">
                        <TabsList className="w-fit">
                            <TabsTrigger value="numbers">{t("tab_numbers")}</TabsTrigger>
                            <TabsTrigger value="text">{t("tab_text")}</TabsTrigger>
                        </TabsList>
                        <TabsContent value="numbers" className="mt-0 flex flex-col gap-3">
                            <BaseRows converter={converter} />
                            <BaseSteps converter={converter} />
                            <BaseAbout converter={converter} />
                        </TabsContent>
                        <TabsContent value="text" className="mt-0 flex flex-col gap-3">
                            <TextEncodingCard />
                        </TabsContent>
                    </Tabs>
                </section>
            </SideLayout>
        </main>
    )
}
