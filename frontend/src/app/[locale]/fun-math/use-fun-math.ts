"use client";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { BoardMap, CellType } from "./fun-math-board";
import { useFunMathStore } from "@/components/fun-math/store";
import { loadSavedData } from "@/shared/lib/persisted-store";
import {
    DEFAULT_LEVEL,
    isLevel,
    type Level,
    computerMove,
    evaluateSafe,
    generateBoard,
    generateRound,
    type GameStatus,
    type LandingResult,
    type LastToken,
    type LogEntry,
    type LogType,
    type MathOperator,
    type RoundData,
    type SpecialResult,
    type Turn,
    type Winner,
} from "./fun-math-logic";

/** State and actions of a FunMath game (the page lays them out). The rules are in fun-math-logic.ts. */
export function useFunMath() {
    const { t: tr, i18n } = useTranslation("funmath");
    // escapeValue is off because React already escapes text (expressions contain "/")
    const t = (key: string, options?: Record<string, unknown>): string =>
        tr(key, { interpolation: { escapeValue: false }, ...options }) as string;

    // The board is random: it is created in the browser after the first render, so the server and the
    // client draw the same (empty) board first and React sees no mismatch.
    const [board, setBoard] = useState<BoardMap>({});
    const [level, setLevelState] = useState<Level>(DEFAULT_LEVEL);
    /** Wins and losses per level, saved on this device. */
    const [record, setRecord] = useState<Record<string, { won: number; lost: number }>>({});
    useEffect(() => {
        // The saved level and record live on the device too, so they are read here, after hydration.
        void loadSavedData(useFunMathStore).then(() => {
            const saved = useFunMathStore.getState();
            const savedLevel = isLevel(saved.level) ? saved.level : DEFAULT_LEVEL;
            setLevelState(savedLevel);
            setRecord(saved.record);
            setBoard(generateBoard(savedLevel));
        });
    }, []);
    const [userPos, setUserPos] = useState<number>(1);
    const [compPos, setCompPos] = useState<number>(100);
    const [round, setRound] = useState<number>(0);
    const [roundData, setRoundData] = useState<RoundData>(() => generateRound(0));
    const [usedNums, setUsedNums] = useState<Set<number>>(() => new Set());
    const [usedOps, setUsedOps] = useState<Set<MathOperator>>(() => new Set());
    const [screen, setScreen] = useState<string>("");
    const [lastToken, setLastToken] = useState<LastToken>("");
    const [gameStatus, setGameStatus] = useState<GameStatus>("playing");
    const [statusMsg, setStatusMsg] = useState<string>("");
    const [log, setLog] = useState<LogEntry[]>([]);
    const [animUser, setAnimUser] = useState<boolean>(false);
    const [animComp, setAnimComp] = useState<boolean>(false);
    const [turn, setTurn] = useState<Turn>("user");

    const addLog = useCallback((msg: string, type: LogType = "info"): void => {
        setLog((l) => [...l, { msg, type, id: Date.now() + Math.random() }]);
    }, []);

    // derived
    const allOpsUsed: boolean = roundData.ops.every((o) => usedOps.has(o));
    const canApply: boolean = allOpsUsed && screen.trim() !== "" && gameStatus === "playing" && turn === "user";

    const expectNum: boolean = lastToken === "" || lastToken === "op";
    const expectOp: boolean = lastToken === "num";

    function pressNum(n: number): void {
        if (!expectNum) return;
        if (usedNums.has(n)) return;
        setScreen((s) => s === "" ? String(n) : s + " " + n);
        setUsedNums((prev) => new Set([...prev, n]));
        setLastToken("num");
    }

    function pressOp(op: MathOperator): void {
        if (!expectOp) return;
        if (usedOps.has(op)) return;
        setScreen((s) => s + " " + op);
        setUsedOps((prev) => new Set([...prev, op]));
        setLastToken("op");
    }

    function pressBack(): void {
        const tokens = screen.trim().split(/\s+/);
        if (tokens.length === 0 || (tokens.length === 1 && tokens[0] === "")) return;
        const last = tokens[tokens.length - 1];
        const remaining = tokens.slice(0, -1).join(" ");
        if (["+", "-", "*", "/", "%"].includes(last)) {
            setUsedOps((prev) => { const s = new Set(prev); s.delete(last as MathOperator); return s; });
            setLastToken("num");
        } else {
            const n = Number(last);
            setUsedNums((prev) => { const s = new Set(prev); s.delete(n); return s; });
            setLastToken(remaining === "" ? "" : "op");
        }
        setScreen(remaining);
    }

    function resolveMove(pos: number, delta: number, isUser: boolean): number {
        let newPos = isUser ? pos + delta : pos - delta;
        newPos = Math.max(1, Math.min(100, newPos));
        return newPos;
    }

    function checkSpecial(pos: number, isUser: boolean): SpecialResult {
        const cell = board[pos] as CellType | undefined;
        if (!cell) return { pos, msg: null, win: null };

        if (cell === "hole") {
            return {
                pos,
                msg: t(isUser ? "log_hole_user" : "log_hole_comp", { pos }),
                win: isUser ? "comp" : "user",
            };
        }
        if (cell === "ladder") {
            const newPos = isUser ? Math.min(100, pos + 10) : Math.max(1, pos - 10);
            return {
                pos: newPos,
                msg: t(isUser ? "log_ladder_user" : "log_ladder_comp", { pos: newPos }),
                win: null,
            };
        }
        return { pos, msg: null, win: null };
    }

    function checkLanding(pos: number, isUser: boolean, otherPos: number): LandingResult {
        if (pos === otherPos) {
            return {
                win: isUser ? "user" : "comp",
                msg: t(isUser ? "log_land_user" : "log_land_comp"),
            };
        }
        return { win: null, msg: null };
    }

    function endGame(winner: Winner, msg: string): void {
        setGameStatus(winner === "user" ? "won" : "lost");
        setStatusMsg(msg);
        setRecord(useFunMathStore.getState().addResult(level, winner === "user"));
    }

    function advanceRound(nextRound: number): void {
        const rd = generateRound(nextRound);
        setRound(nextRound);
        setRoundData(rd);
        setUsedNums(new Set());
        setUsedOps(new Set());
        setScreen("");
        setLastToken("");
        setTurn("user");
    }

    function applyUserMove(): void {
        if (!canApply) return;
        const result = evaluateSafe(screen);
        if (result === null) { addLog(t("log_invalid_expression"), "error"); return; }

        const delta = Math.abs(result);
        addLog(t("log_user_move", { expr: screen, result, delta }), "user");

        // user move
        let uPos = resolveMove(userPos, delta, true);
        setAnimUser(true);
        setTimeout(() => setAnimUser(false), 600);

        // special check
        const sp = checkSpecial(uPos, true);
        uPos = sp.pos;
        if (sp.msg) addLog(sp.msg, sp.win ? "event" : "info");
        if (sp.win) { setUserPos(uPos); endGame(sp.win, sp.msg ?? ""); return; }

        // landing on opponent?
        const land = checkLanding(uPos, true, compPos);
        if (land.win) { setUserPos(uPos); addLog(land.msg ?? "", "event"); endGame(land.win, land.msg ?? ""); return; }

        // win?
        if (uPos >= 100) {
            setUserPos(100);
            addLog(t("log_user_win"), "win");
            endGame("user", t("status_user_win"));
            return;
        }

        setUserPos(uPos);

        // computer turn
        setTurn("comp");
        setTimeout(() => {
            const { expr: cExpr, result: cResult } = computerMove(roundData.nums, roundData.ops);
            const cDelta = Math.abs(cResult ?? 1);
            addLog(t("log_comp_move", { expr: cExpr, result: cResult ?? 0, delta: cDelta }), "comp");

            let cPos = resolveMove(compPos, cDelta, false);
            setAnimComp(true);
            setTimeout(() => setAnimComp(false), 600);

            const cSp = checkSpecial(cPos, false);
            cPos = cSp.pos;
            if (cSp.msg) addLog(cSp.msg, cSp.win ? "event" : "info");
            if (cSp.win) { setCompPos(cPos); endGame(cSp.win, cSp.msg ?? ""); return; }

            const cLand = checkLanding(cPos, false, uPos);
            if (cLand.win) { setCompPos(cPos); addLog(cLand.msg ?? "", "event"); endGame(cLand.win, cLand.msg ?? ""); return; }

            if (cPos <= 1) {
                setCompPos(1);
                addLog(t("log_comp_win"), "win");
                endGame("comp", t("status_comp_win"));
                return;
            }

            setCompPos(cPos);
            advanceRound(round + 1);
        }, 1200);
    }

    function restartGame(nextLevel: Level = level): void {
        setBoard(generateBoard(nextLevel));
        setUserPos(1);
        setCompPos(100);
        setRound(0);
        setRoundData(generateRound(0));
        setUsedNums(new Set());
        setUsedOps(new Set());
        setScreen("");
        setLastToken("");
        setGameStatus("playing");
        setStatusMsg("");
        setLog([]);
        setTurn("user");
    }

    // the result dialog is open while a finished game has not been dismissed; closing it keeps the final board on screen
    const [resultDismissed, setResultDismissed] = useState<boolean>(false);
    const resultOpen = gameStatus !== "playing" && !resultDismissed;
    const setResultOpen = (open: boolean): void => setResultDismissed(!open);

    return {
        t, board, userPos, compPos, round, roundData, usedNums, usedOps, screen, gameStatus, statusMsg, log,
        animUser, animComp, turn, canApply, expectNum, expectOp, resultOpen, setResultOpen,
        level, record, i18n,
        pressNum, pressOp, pressBack, applyUserMove,
        restartGame: () => { setResultDismissed(false); restartGame(); },
        /** A new level starts a new game on a new board. */
        setLevel: (next: Level) => {
            if (next === level) return;
            useFunMathStore.getState().setLevel(next);
            setLevelState(next);
            setResultDismissed(false);
            restartGame(next);
        },
    };
}

export type FunMathT = ReturnType<typeof useFunMath>;
