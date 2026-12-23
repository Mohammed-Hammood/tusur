"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiSwordLine, RiUserAddLine } from "react-icons/ri"
import { ProfilePhotoElement } from "@/components/shared/elements/profile-photo-element"
import { Button } from "@/components/shared/shadcn-ui"
import { toPublicProfile } from "@/shared/api/backend"
import { useMatchActions } from "../hooks"
import { useOpenMatches, useStats } from "../queries"
import { Game3XInviteModal } from "../modals"
import type { MatchT } from "../types"

type Props = {
    /** The user id of the logged in user. */
    myId: number
    onOpenMatch: (matchId: number) => void
}

/** Where the online game starts: invite a player, answer the invitations, go back to the games being played. */
export function OnlineLobby({ myId, onOpenMatch }: Props) {
    const { t } = useTranslation("3x")
    const [inviting, setInviting] = useState(false)
    const { data, isPending } = useOpenMatches()
    const { data: stats } = useStats()
    const { answer } = useMatchActions()

    const matches = data?.items ?? []

    return (
        <div className="flex w-full max-w-[520px] flex-col gap-4">
            <section className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground">
                <h2 className="text-lg font-bold">{t("online_title")}</h2>
                <p className="text-sm text-muted-foreground">{t("online_description")}</p>
                <Button type="button" onClick={() => setInviting(true)} className="gap-2 self-start">
                    <RiUserAddLine aria-hidden />
                    {t("invite_player")}
                </Button>
                {stats && stats.played > 0 && (
                    <p className="text-xs text-muted-foreground">{t("record", { wins: stats.wins, losses: stats.losses })}</p>
                )}
            </section>

            <section aria-busy={isPending} className="flex flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground">
                <h2 className="font-bold">{t("your_games")}</h2>
                {!isPending && matches.length === 0 && <p className="text-sm text-muted-foreground">{t("no_open_games")}</p>}
                <ul className="flex flex-col gap-2">
                    {matches.map((match) => (
                        <MatchRow
                            key={match.id}
                            match={match}
                            myId={myId}
                            busy={answer.isPending}
                            onOpen={() => onOpenMatch(match.id)}
                            onAnswer={(action) =>
                                answer.mutate({ matchId: match.id, action }, { onSuccess: (m) => action === "accept" && onOpenMatch(m.id) })
                            }
                        />
                    ))}
                </ul>
            </section>

            <Game3XInviteModal open={inviting} onClose={() => setInviting(false)} onInvited={(match) => onOpenMatch(match.id)} />
        </div>
    )
}

type RowProps = {
    match: MatchT
    myId: number
    busy: boolean
    onOpen: () => void
    onAnswer: (action: "accept" | "decline") => void
}

function MatchRow({ match, myId, busy, onOpen, onAnswer }: RowProps) {
    const { t } = useTranslation("3x")
    const opponent = match.black.id === myId ? match.blue : match.black
    const name = opponent.full_name || opponent.handle
    const invitedMe = match.status === "invited" && match.inviter_id !== myId
    const iInvited = match.status === "invited" && match.inviter_id === myId

    const status = invitedMe ? t("status_invited_you", { name }) : iInvited ? t("status_waiting_answer", { name }) : t("status_playing")

    return (
        <li className="flex flex-wrap items-center gap-3 rounded-lg border p-2">
            <ProfilePhotoElement profile={toPublicProfile(opponent)} height="36px" width="36px" />
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{name}</span>
                <span className="truncate text-xs text-muted-foreground">{status}</span>
            </span>
            <span className="flex flex-wrap gap-1.5">
                {invitedMe ? (
                    <>
                        <Button type="button" size="sm" disabled={busy} onClick={() => onAnswer("accept")} className="gap-1">
                            <RiSwordLine aria-hidden />
                            {t("accept")}
                        </Button>
                        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => onAnswer("decline")}>
                            {t("decline")}
                        </Button>
                    </>
                ) : (
                    <>
                        <Button type="button" size="sm" onClick={onOpen}>
                            {t("open_game")}
                        </Button>
                        {iInvited && (
                            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => onAnswer("decline")}>
                                {t("cancel_invitation")}
                            </Button>
                        )}
                    </>
                )}
            </span>
        </li>
    )
}
