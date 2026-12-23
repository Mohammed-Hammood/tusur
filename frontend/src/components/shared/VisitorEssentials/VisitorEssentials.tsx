"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ToastContainer } from "react-toastify";
import { Analytics } from "@vercel/analytics/react";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useVisitors } from "@/components/shared/hooks";
import { FirstVisitThemes } from "@/components/shared/modals/theme-presets-modal";
import { Visitor } from "@/shared/lib";
import { useVisitEvents } from "@/components/shared/visitors/use-visit-events";

/** Remembers the pages the visitor opened. */
function useTrackVisitedPage() {
    const pathname = usePathname();
    useEffect(() => {
        new Visitor().setVisitedPage(pathname);
    }, [pathname]);
}

/** Hooks and widgets the whole site needs, loaded after the UI mounted. */
export default function VisitorEssentials() {
    useVisitors();
    useTrackVisitedPage();
    useVisitEvents();

    return (
        <>
            <ToastContainer />
            <FirstVisitThemes />
            <ReactQueryDevtools initialIsOpen={false} />
            <Analytics />
        </>
    );
}
