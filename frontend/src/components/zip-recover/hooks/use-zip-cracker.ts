"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Attack, ProgressMsg, RecoveryResult, WorkerOut, ZipEntry } from "../types";
import { buildCrackTarget, extractZipCrypto, parseZip, type ParsedZip } from "../lib";

export interface Download {
    url: string;
    name: string;
}

const EMPTY_PROGRESS: ProgressMsg = { type: "progress", tried: 0, total: null, rate: 0, last: "" };

/**
 * Owns the archive, the selected entry, and the cracking worker. Everything
 * runs in the browser: the file bytes never leave the page.
 */
export function useZipCracker() {
    const [fileName, setFileName] = useState("");
    const [parsed, setParsed] = useState<ParsedZip | null>(null);
    const [selected, setSelected] = useState(0);
    /** i18n key of a load error, or "" when there is none. */
    const [errorKey, setErrorKey] = useState("");

    const [running, setRunning] = useState(false);
    const [progress, setProgress] = useState<ProgressMsg>(EMPTY_PROGRESS);
    const [result, setResult] = useState<RecoveryResult | null>(null);
    const [download, setDownload] = useState<Download | null>(null);

    const workerRef = useRef<Worker | null>(null);

    const entries: ZipEntry[] = parsed?.entries ?? [];
    const encryptedEntries: ZipEntry[] = entries.filter((e) => e.encrypted);
    const activeEntry: ZipEntry | undefined = encryptedEntries[selected];

    const clearRun = useCallback(() => {
        setResult(null);
        setProgress(EMPTY_PROGRESS);
        setDownload((d) => {
            if (d) URL.revokeObjectURL(d.url);
            return null;
        });
    }, []);

    const loadFile = useCallback(
        async (file: File) => {
            setErrorKey("");
            clearRun();
            try {
                const bytes = new Uint8Array(await file.arrayBuffer());
                const p = parseZip(bytes);
                setParsed(p);
                setFileName(file.name);
                setSelected(0);
                if (!p.entries.some((e) => e.encrypted)) setErrorKey("error_no_encrypted");
            } catch (e) {
                setParsed(null);
                const code = e instanceof Error ? e.message : "error_read";
                setErrorKey(
                    code === "zip64_unsupported" ? "error_zip64" : code === "not_a_zip" ? "error_not_zip" : "error_read",
                );
            }
        },
        [clearRun],
    );

    const onFound = useCallback(
        async (password: string) => {
            // Already fully verified by the worker (CRC for ZipCrypto, HMAC for AES).
            setResult({ ok: true, password });
            if (!parsed || !activeEntry) return;
            if (activeEntry.encryption === "zipcrypto" && activeEntry.compressionMethod <= 8) {
                try {
                    const plain = await extractZipCrypto(parsed, activeEntry, password);
                    const url = URL.createObjectURL(new Blob([plain as BlobPart]));
                    setDownload({ url, name: activeEntry.name.split("/").pop() || "recovered.bin" });
                } catch {
                    /* download is best-effort; the password itself is verified */
                }
            }
        },
        [parsed, activeEntry],
    );

    const stop = useCallback(() => {
        workerRef.current?.postMessage({ type: "stop" });
        workerRef.current?.terminate();
        workerRef.current = null;
        setRunning(false);
    }, []);

    const start = useCallback(
        (attack: Attack) => {
            if (!parsed || !activeEntry) return;
            clearRun();

            const target = buildCrackTarget(parsed, activeEntry);
            const worker = new Worker(new URL("../workers/cracker.worker.ts", import.meta.url));
            workerRef.current = worker;
            setRunning(true);

            worker.onmessage = (e: MessageEvent<WorkerOut>) => {
                const m = e.data;
                if (m.type === "progress") {
                    setProgress(m);
                } else if (m.type === "found") {
                    setProgress((p) => ({ ...p, tried: m.tried }));
                    setRunning(false);
                    worker.terminate();
                    workerRef.current = null;
                    void onFound(m.password);
                } else if (m.type === "exhausted") {
                    setProgress((p) => ({ ...p, tried: m.tried }));
                    setRunning(false);
                    worker.terminate();
                    workerRef.current = null;
                    setResult({ ok: false, reason: "exhausted" });
                } else if (m.type === "error") {
                    setRunning(false);
                    worker.terminate();
                    workerRef.current = null;
                    setResult({ ok: false, reason: "error" });
                }
            };

            // A worker-level failure (fails to load, uncaught throw, bad postMessage):
            // without this the UI would stay stuck on "running" forever.
            worker.onerror = () => {
                setRunning(false);
                worker.terminate();
                workerRef.current = null;
                setResult({ ok: false, reason: "error" });
            };

            worker.postMessage({ type: "start", target, attack });
        },
        [parsed, activeEntry, clearRun, onFound],
    );

    useEffect(
        () => () => {
            workerRef.current?.terminate();
        },
        [],
    );

    return {
        fileName,
        entries,
        encryptedEntries,
        activeEntry,
        selected,
        setSelected,
        errorKey,
        loadFile,
        running,
        progress,
        result,
        download,
        start,
        stop,
    };
}
