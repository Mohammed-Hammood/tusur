"use client"
import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/shared/hooks";
import { ProvidersList } from "@/components/admin";
import { PathBar } from "@/components/shared/path-bar";
import { AppRoutes } from "@/shared/routes";

/** The outside services the site uses (hosting, domain, APIs...), with links and what each one does. Admins only. */
export default function ProvidersPage() {
    const { isAdmin } = useAuth()
    const router = useRouter()
    const { t } = useTranslation("admin")

    useLayoutEffect(() => {
        if (!isAdmin) router.replace("/")
    }, [isAdmin, router])

    if (!isAdmin) return null

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "admin_panel", path: AppRoutes.admin }, { title: "providers_title", path: "" }]} />
            <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-4">
                <header className="flex flex-col gap-1 rounded-lg border border-border bg-card p-4 text-card-foreground">
                    <h1 className="text-2xl font-bold">{t("providers_title")}</h1>
                    <p className="text-sm">{t("providers_description")}</p>
                </header>
                <ProvidersList />
            </div>
        </main>
    )
}
