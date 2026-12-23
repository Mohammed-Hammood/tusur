"use client";
import { AppHeading } from "@/components/shared/app-heading";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/shared/hooks";
import { RiRobot2Fill, RiUser3Fill } from "react-icons/ri";
import { PathBar } from "@/components/shared/path-bar";
import { Button } from "@/components/shared/shadcn-ui";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Game3XAddGroupModal, Game3XResultModal } from "../modals";
import { OnlineGame } from "../online";
import { cn } from "@/shared/lib";
import type { GameModeT, Move, Owner, PlayMode, Piece, Scores } from "../types";
import { Game3XBoard, pieceShape } from "../board";
import { Game3XSettings } from "../settings";
import {
    chooseComputerMove,
    createPieces,
    getWinningLine,
    movePiece,
    opponentOf,
} from "../lib";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

const COMPUTER: Owner = "blue";
const FIRST_TURN: Owner = "black";
const COMPUTER_DELAY_MS = 700;
const EMPTY_SCORES: Scores = { black: 0, blue: 0 };

/** The 3X game: against the computer, two players on this device, or online with another user (?match=<id>). */
export function Game3X() {
    const { t } = useTranslation("3x");
    const { isAdmin } = useAuth();

    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [mode, setMode] = useState<PlayMode>("one-player");
    // "Online" is picked in the settings; an address with ?match=<id> (a notification) opens it too
    const [onlineChosen, setOnlineChosen] = useState<boolean>(false);
    const matchParam = Number(searchParams.get("match"));
    const matchId = Number.isInteger(matchParam) && matchParam > 0 ? matchParam : null;
    const online = onlineChosen || matchId !== null;
    const [pieces, setPieces] = useState<Piece[]>(createPieces);
    const [turn, setTurn] = useState<Owner>(FIRST_TURN);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [winner, setWinner] = useState<Owner | null>(null);
    const [scores, setScores] = useState<Scores>(EMPTY_SCORES);
    const [resultModal, setResultModal] = useState<boolean>(false);
    const [groupModal, setGroupModal] = useState<boolean>(false);

    const single = mode === "one-player";
    const isComputerTurn = single && turn === COMPUTER && !winner;
    const interactive = !winner && !isComputerTurn;
    const winningLine = useMemo(() => (winner ? getWinningLine(pieces, winner) : null), [pieces, winner]);

    const names: Record<Owner, string> = {
        black: single ? t("you") : t("player_1"),
        blue: single ? t("computer") : t("player_2"),
    };

    const resetGame = useCallback((): void => {
        setPieces(createPieces());
        setTurn(FIRST_TURN);
        setSelectedId(null);
        setWinner(null);
        setResultModal(false);
    }, []);

    const resetScores = (): void => setScores(EMPTY_SCORES);

    /** Shows a match (the address keeps it: a reload, a shared link or a notification lead back to it) or the lobby. */
    const openMatch = (id: number | null): void => {
        setOnlineChosen(true);
        router.push(id === null ? pathname : `${pathname}?match=${id}`);
    };

    const changeMode = (next: GameModeT): void => {
        if (next === "online") {
            setOnlineChosen(true);
            return;
        }
        setOnlineChosen(false);
        if (matchId !== null) router.replace(pathname);
        setMode(next);
        resetGame();
        resetScores();
    };

    /** Applies a move for the player whose turn it is, then checks for a win. */
    const applyMove = useCallback((move: Move): void => {
        const next = movePiece(pieces, move);
        setPieces(next);
        setSelectedId(null);

        if (getWinningLine(next, turn)) {
            setWinner(turn);
            setScores((s) => ({ ...s, [turn]: s[turn] + 1 }));
            setResultModal(true);
        } else {
            setTurn(opponentOf(turn));
        }
    }, [pieces, turn]);

    const handleCellClick = (cell: number): void => {
        if (!interactive) return;
        const piece = pieces.find((p) => p.position === cell);

        if (piece) {
            // Pick up (or put down) one of your own pieces.
            if (piece.owner === turn) setSelectedId(piece.id === selectedId ? null : piece.id);
        } else if (selectedId !== null) {
            applyMove({ pieceId: selectedId, to: cell });
        }
    };

    // Computer plays after a short pause so the move is easy to follow.
    useEffect(() => {
        if (!isComputerTurn) return;
        const timer = setTimeout(() => {
            const move = chooseComputerMove(pieces, COMPUTER);
            if (move) applyMove(move);
        }, COMPUTER_DELAY_MS);
        return () => clearTimeout(timer);
    }, [isComputerTurn, pieces, applyMove]);

    const statusText = winner
        ? (single
            ? (winner === COMPUTER ? t("computer_wins") : t("you_win"))
            : t("player_wins", { name: names[winner] }))
        : isComputerTurn
            ? t("computer_thinking")
            : selectedId !== null
                ? t("hint_select_cell")
                : single ? `${t("your_turn")} · ${t("hint_select_piece")}` : `${t("turn_of", { name: names[turn] })} · ${t("hint_select_piece")}`;

    return (
        <>
            <main className="flex select-none flex-col gap-2.5">
                <PathBar />

                <SideLayout>
                    <SideColumn>
                        <SideCard className="gap-1">
                            <AppHeading icon="grid">{t("page_title")}</AppHeading>
                            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        </SideCard>
                        <Game3XSettings
                            mode={online ? "online" : mode}
                            onModeChange={changeMode}
                            onNewGame={resetGame}
                            onResetScores={resetScores}
                            onOpenGroup={isAdmin ? () => setGroupModal(true) : undefined}
                        />
                    </SideColumn>

                    <section className="flex flex-1 flex-col items-center gap-4 min-w-0 w-full">
                    {online ? (
                        <OnlineGame matchId={matchId} onOpenMatch={openMatch} />
                    ) : (
                        <>
                        <div
                            role="status"
                            aria-live="polite"
                            className={cn(
                                "flex min-h-11 w-full max-w-[520px] items-center justify-center gap-3 rounded-xl border px-4 py-2 text-center text-sm font-semibold",
                                "bg-card text-card-foreground",
                                winner ? "border-highlight bg-highlight/10" : "border-border",
                            )}
                        >
                            <span>{statusText}</span>
                            {winner && !resultModal && (
                                <Button size="sm" onClick={resetGame}>{t("play_again")}</Button>
                            )}
                        </div>

                        <Game3XBoard
                            pieces={pieces}
                            selectedId={selectedId}
                            turn={turn}
                            winningLine={winningLine}
                            interactive={interactive}
                            onCellClick={handleCellClick}
                        />

                        <div className="grid w-full max-w-[520px] grid-cols-2 gap-3">
                            {(["black", "blue"] as Owner[]).map((owner) => {
                                const active = !winner && turn === owner;
                                return (
                                    <div
                                        key={owner}
                                        className={cn(
                                            "flex flex-col items-center gap-1 rounded-xl border-2 bg-card p-3 transition-colors text-card-foreground",
                                            active ? "border-highlight shadow-md" : "border-border",
                                        )}
                                    >
                                        <span className={cn("flex size-10 items-center justify-center", pieceShape(owner))}>
                                            {owner === COMPUTER && single
                                                ? <RiRobot2Fill aria-hidden className="size-5 text-white" />
                                                : <RiUser3Fill aria-hidden className="size-5 text-white" />}
                                        </span>
                                        <span className="text-sm font-semibold">{names[owner]}</span>
                                        <span className="text-xs opacity-60">{t(owner)} · {t("score")}</span>
                                        <span className="text-3xl font-black tabular-nums" aria-label={`${t("score")}: ${scores[owner]}`}>
                                            {scores[owner]}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                        </>
                    )}
                    </section>

                </SideLayout>
            </main>

            <Game3XResultModal
                open={resultModal && !online}
                onClose={() => setResultModal(false)}
                winner={winner}
                playMode={mode}
                scores={scores}
                resetGame={resetGame}
            />
            <Game3XAddGroupModal open={groupModal} onClose={() => setGroupModal(false)} />
        </>
    );
}
