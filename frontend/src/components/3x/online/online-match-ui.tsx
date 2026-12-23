"use client"
import { useCallback, useMemo, useState } from "react"
import type { TFunction } from "i18next"
import { useTranslation } from "react-i18next"
import { RiArrowLeftLine, RiUser3Fill } from "react-icons/ri"
import { Loader } from "@/components/shared/loaders/loader-ui"
import { Button } from "@/components/shared/shadcn-ui"
import { ApiError } from "@/shared/api/request"
import { cn } from "@/shared/lib"
import { Game3XBoard, pieceShape } from "../board"
import { formatCountdown, useExpiry, useMatchActions } from "../hooks"
import { useMatch, useStats } from "../queries"
import type { MatchT, Owner } from "../types"

type Props = {
    matchId: number
    /** The user id of the logged in user. */
    myId: number
    /** Shows another match (a rematch), or the lobby (null). */
    onOpenMatch: (matchId: number | null) => void
}

/** What the status bar says about the match, from the point of view of `myColor`. */
function statusOf(match: MatchT, myColor: Owner, iInvited: boolean, opponentName: string, hint: string, t: TFunction): string {
    switch (match.status) {
        case "invited":
            return iInvited ? t("waiting_for_answer", { name: opponentName }) : t("invited_you", { name: opponentName })
        case "active":
            return match.turn === myColor ? `${t("your_turn")} · ${hint}` : t("waiting_for_move", { name: opponentName })
        case "finished":
            if (match.winner === myColor) return match.end_reason === "resigned" ? t("opponent_resigned", { name: opponentName }) : t("you_win")
            return match.end_reason === "resigned" ? t("you_resigned", { name: opponentName }) : t("player_wins", { name: opponentName })
        case "declined":
            return t("invitation_declined", { name: opponentName })
        case "cancelled":
            return t("invitation_cancelled")
        case "expired":
            return match.started_at ? t("game_expired") : t("invitation_expired")
    }
}

/** One online match: the invitation (accept / decline), the game, and what comes after it (rematch). */
export function OnlineMatch({ matchId, myId, onOpenMatch }: Props) {
    const { t } = useTranslation("3x")
    const { data: match, isPending, error, refetch } = useMatch(matchId)
    const { data: stats } = useStats()
    const { answer, move } = useMatchActions()
    const [selectedId, setSelectedId] = useState<number | null>(null)
    const [confirmResign, setConfirmResign] = useState(false)

    // the server expires an unanswered invitation / an idle game when it is asked about it
    const reload = useCallback(() => void refetch(), [refetch])
    const open = match?.status === "invited" || match?.status === "active"
    const secondsLeft = useExpiry(open ? match?.expires_at : null, reload)

    const winningLine = useMemo(() => match?.winning_line ?? null, [match])

    const back = (
        <Button type="button" variant="ghost" size="sm" onClick={() => onOpenMatch(null)} className="gap-1 self-start">
            <RiArrowLeftLine aria-hidden className="rtl:-scale-x-100" />
            {t("back_to_games")}
        </Button>
    )

    if (isPending) return <Loader size={60} minHeight={200} />
    if (error || !match) {
        return (
            <div className="flex w-full max-w-[520px] flex-col gap-3">
                {back}
                <p role="alert" className="rounded-xl border bg-card p-4 text-center text-sm text-card-foreground">
                    {error instanceof ApiError && error.status === 404 ? t("game_not_found") : t("game_load_failed")}
                </p>
            </div>
        )
    }

    const myColor: Owner = match.black.id === myId ? "black" : "blue"
    const opponent = myColor === "black" ? match.blue : match.black
    const opponentName = opponent.full_name || opponent.handle
    const myTurn = match.status === "active" && match.turn === myColor
    const iInvited = match.inviter_id === myId
    const record = stats?.opponents.find((item) => item.opponent.id === opponent.id)
    // the score is the record of the two players against each other (all their finished games)
    const mine = record?.wins ?? 0
    const theirs = record?.losses ?? 0
    const scores: Record<Owner, number> = myColor === "black" ? { black: mine, blue: theirs } : { black: theirs, blue: mine }

    const hint = selectedId !== null ? t("hint_select_cell") : t("hint_select_piece")
    const status = statusOf(match, myColor, iInvited, opponentName, hint, t)
    const over = match.status !== "invited" && match.status !== "active"

    const handleCellClick = (cell: number): void => {
        if (!myTurn || move.isPending) return
        const piece = match.pieces.find((p) => p.position === cell)
        if (piece) {
            if (piece.owner === myColor) setSelectedId(piece.id === selectedId ? null : piece.id)
        } else if (selectedId !== null) {
            move.mutate({ matchId: match.id, pieceId: selectedId, to: cell, moveCount: match.move_count })
            setSelectedId(null)
        }
    }

    return (
        <div className="flex w-full flex-col items-center gap-4">
            <div className="flex w-full max-w-[520px] flex-col">{back}</div>

            <div
                role="status"
                aria-live="polite"
                className={cn(
                    "flex min-h-11 w-full max-w-[520px] flex-col items-center justify-center gap-2 rounded-xl border px-4 py-2 text-center text-sm font-semibold",
                    "bg-card text-card-foreground",
                    match.status === "finished" && match.winner === myColor ? "border-highlight bg-highlight/10" : "border-border",
                )}
            >
                <span>{status}</span>

                {match.status === "invited" && (
                    <>
                        {secondsLeft !== null && (
                            <span className="text-xs font-normal text-muted-foreground">
                                {t("expires_in", { time: formatCountdown(secondsLeft) })}
                            </span>
                        )}
                        <span className="flex flex-wrap justify-center gap-2">
                            {iInvited ? (
                                <Button type="button" size="sm" variant="outline" disabled={answer.isPending} onClick={() => answer.mutate({ matchId: match.id, action: "decline" })}>
                                    {t("cancel_invitation")}
                                </Button>
                            ) : (
                                <>
                                    <Button type="button" size="sm" disabled={answer.isPending} onClick={() => answer.mutate({ matchId: match.id, action: "accept" })}>
                                        {t("accept")}
                                    </Button>
                                    <Button type="button" size="sm" variant="outline" disabled={answer.isPending} onClick={() => answer.mutate({ matchId: match.id, action: "decline" })}>
                                        {t("decline")}
                                    </Button>
                                </>
                            )}
                        </span>
                    </>
                )}

                {match.status === "finished" && (
                    <Button
                        type="button"
                        size="sm"
                        disabled={answer.isPending}
                        onClick={() => answer.mutate({ matchId: match.id, action: "rematch" }, { onSuccess: (next) => onOpenMatch(next.id) })}
                    >
                        {t("rematch")}
                    </Button>
                )}
            </div>

            <Game3XBoard
                pieces={match.pieces}
                selectedId={selectedId}
                turn={match.turn}
                winningLine={winningLine}
                interactive={myTurn && !move.isPending}
                onCellClick={handleCellClick}
            />

            <div className="grid w-full max-w-[520px] grid-cols-2 gap-3">
                {(["black", "blue"] as Owner[]).map((owner) => {
                    const player = owner === "black" ? match.black : match.blue
                    const isMe = player.id === myId
                    const active = match.status === "active" && match.turn === owner
                    return (
                        <div
                            key={owner}
                            className={cn(
                                "flex flex-col items-center gap-1 rounded-xl border-2 bg-card p-3 text-card-foreground transition-colors",
                                active ? "border-highlight shadow-md" : "border-border",
                            )}
                        >
                            <span className={cn("flex size-10 items-center justify-center", pieceShape(owner))}>
                                <RiUser3Fill aria-hidden className="size-5 text-white" />
                            </span>
                            <span className="max-w-full truncate text-sm font-semibold">{isMe ? t("you") : player.full_name || player.handle}</span>
                            <span className="text-xs opacity-60">{t(owner)} · {t("score")}</span>
                            <span className="text-3xl font-black tabular-nums" aria-label={`${t("score")}: ${scores[owner]}`}>
                                {scores[owner]}
                            </span>
                        </div>
                    )
                })}
            </div>

            {match.status === "active" && (
                <div className="flex items-center gap-2">
                    {confirmResign ? (
                        <>
                            <span className="text-sm">{t("resign_confirm")}</span>
                            <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={answer.isPending}
                                onClick={() => {
                                    setConfirmResign(false)
                                    answer.mutate({ matchId: match.id, action: "resign" })
                                }}
                            >
                                {t("resign_yes")}
                            </Button>
                            <Button type="button" size="sm" variant="outline" onClick={() => setConfirmResign(false)}>
                                {t("resign_no")}
                            </Button>
                        </>
                    ) : (
                        <Button type="button" size="sm" variant="outline" onClick={() => setConfirmResign(true)}>
                            {t("resign")}
                        </Button>
                    )}
                </div>
            )}

            {over && match.status !== "finished" && (
                <Button type="button" variant="outline" size="sm" onClick={() => onOpenMatch(null)}>
                    {t("back_to_games")}
                </Button>
            )}
        </div>
    )
}
