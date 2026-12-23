"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiScalesLine } from "react-icons/ri"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { useCompareUrlSync } from "../hooks/use-compare-url-sync"
import { carsByIds, MAX_COMPARE_CARS } from "../lib/compare"
import { PageSideCard } from "../side/page-side-card-ui"
import { useCarsCompareStore } from "../store/cars-compare-store"
import { CompareTable } from "./compare-table-ui"

/** The comparison of up to three cars (/cars/compare?cars=a,b,c). The cars are saved on the device and kept in the address, so the link can be shared. */
export function ComparePage() {
    const { t } = useTranslation("cars")
    useCompareUrlSync()
    const ids = useCarsCompareStore((state) => state.ids)
    const cars = carsByIds(ids)
    const title = t("compare_title")

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title, path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <PageSideCard title={title} summary={t("compare_summary", { max: MAX_COMPARE_CARS })} />
                </SideColumn>
                <section className="min-w-0">
                    {cars.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-card p-10 text-center text-card-foreground">
                            <RiScalesLine className="size-8 text-highlight" aria-hidden />
                            <p className="font-semibold">{t("compare_empty_title")}</p>
                            <p className="text-sm text-muted-foreground">{t("compare_empty_hint")}</p>
                            <Link href={AppRoutes.cars} className="text-sm text-highlight hover:underline">
                                {t("back_to_list")}
                            </Link>
                        </div>
                    ) : (
                        <CompareTable cars={cars} />
                    )}
                </section>
            </SideLayout>
        </main>
    )
}
