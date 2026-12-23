"use client"
import { useTranslation } from "react-i18next"
import { RiLockLine } from "react-icons/ri"
import { useAuthModals } from "@/components/shared/auth-modals"
import { useAuth } from "@/components/shared/hooks"
import { Loader } from "@/components/shared/loaders/loader-ui"
import { Button } from "@/components/shared/shadcn-ui"
import { useMatchesSync } from "../hooks"
import { OnlineLobby } from "./online-lobby-ui"
import { OnlineMatch } from "./online-match-ui"

type Props = {
    /** The match shown (from the address: /3x?match=12), or null for the lobby. */
    matchId: number | null
    onOpenMatch: (matchId: number | null) => void
}

/** The online game: needs a logged in user, keeps the matches live from the websocket. */
export function OnlineGame({ matchId, onOpenMatch }: Props) {
    const { t } = useTranslation("common")
    const { profile, isAuthenticated, isLoading } = useAuth()
    const { openAuth } = useAuthModals()
    useMatchesSync()

    if (isLoading) return <Loader size={60} minHeight={200} />

    if (!isAuthenticated || !profile) {
        return (
            <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-xl border bg-card p-8 text-center text-card-foreground">
                <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <RiLockLine className="size-7" aria-hidden />
                </span>
                <div className="flex flex-col gap-1">
                    <h2 className="text-lg font-semibold">{t("login_required_message")}</h2>
                    <p className="text-sm text-muted-foreground">{t("login_required_hint")}</p>
                </div>
                <Button type="button" className="w-full max-w-[220px]" onClick={openAuth}>
                    {t("login_required_login")}
                </Button>
            </div>
        )
    }

    // `profile.id` is the id of the user (the players of a match are users)
    return matchId === null ? (
        <OnlineLobby myId={profile.id} onOpenMatch={onOpenMatch} />
    ) : (
        <OnlineMatch key={matchId} matchId={matchId} myId={profile.id} onOpenMatch={onOpenMatch} />
    )
}
