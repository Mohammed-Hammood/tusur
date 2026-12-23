"use client"
import { useEffect, useRef } from 'react'
import { useMutation } from "@tanstack/react-query"
import { Visitor } from "@/shared/lib";
import { useApiErrorHandler } from "./useApiErrorHandler";
import { useAuth } from "./useAuth";
import { sendVisitor } from "../visitors/visitors-actions";

/** Sends the data of the visitor once when the app opens, and again (production only) every time it has changed. */
export function useVisitors(): void {
    const seconds: number = 4;
    const { token, profile } = useAuth()
    const visitorRef = useRef(new Visitor(profile).getData())
    const isProd = process.env.NODE_ENV === 'production'
    // A background request: a failure shows no toast (a 401 still logs the user out).
    const handleError = useApiErrorHandler({ silent: true })

    const { mutate } = useMutation({
        mutationKey: ["visitors", "send"],
        mutationFn: ({ visitor, newVisit }: { visitor: ReturnType<Visitor["getData"]>; newVisit: boolean }) =>
            sendVisitor(visitor, token, newVisit),
        retry: 0,
        onError: handleError,
    })

    const sentFirst = useRef(false)
    useEffect(() => {
        if (sentFirst.current) return
        sentFirst.current = true
        // the first save of the page load counts a visit
        mutate({ visitor: visitorRef.current, newVisit: true })
    }, [mutate])

    useEffect(() => {
        const interval = setInterval(() => {
            const visitor = new Visitor(profile).getData();

            if (JSON.stringify(visitorRef.current) !== JSON.stringify(visitor) && isProd) {
                visitorRef.current = visitor;
                mutate({ visitor, newVisit: false });
            }
        }, seconds * 1000);

        return () => clearInterval(interval)
    }, [profile, isProd, mutate])
}
