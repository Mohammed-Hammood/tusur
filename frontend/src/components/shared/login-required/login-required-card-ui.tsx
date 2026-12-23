"use client"
import { useTranslation } from "react-i18next"
import { RiLockLine } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks"
import { useAuthModals } from "@/components/shared/auth-modals"
import { Loader } from "@/components/shared/loaders"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"

type Props = {
    position?: "fixed" | "relative"
    size?: number
    height?: string
    minHeight?: number
    loaderBgColor?: string
}

/**
 * Shown instead of a page that needs a signed in visitor.
 * Same frame as the pages (path bar + card with the theme colors), so it does not look like an error box.
 */
export function LoginRequired({ position = "relative", size, height, minHeight, loaderBgColor = "transparent" }: Props) {
    const { isLoading } = useAuth()
    const { openAuth } = useAuthModals()
    const { t } = useTranslation("common")

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <section
                aria-busy={isLoading}
                className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-lg border border-border bg-card p-8 text-center text-card-foreground shadow-xs"
            >
                {isLoading ? (
                    <>
                        <Loader size={size ?? 50} minHeight={minHeight} position={position} height={height} backgroundColor={loaderBgColor} />
                        <p className="text-sm text-muted-foreground">{t("login_required_wait")}</p>
                    </>
                ) : (
                    <>
                        <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <RiLockLine className="size-7" aria-hidden />
                        </span>
                        <div className="flex flex-col gap-1">
                            <h1 className="text-lg font-semibold">{t("login_required_message")}</h1>
                            <p className="text-sm text-muted-foreground">{t("login_required_hint")}</p>
                        </div>
                        <Button type="button" className="w-full max-w-[220px]" onClick={openAuth}>
                            {t("login_required_login")}
                        </Button>
                    </>
                )}
            </section>
        </main>
    )
}
