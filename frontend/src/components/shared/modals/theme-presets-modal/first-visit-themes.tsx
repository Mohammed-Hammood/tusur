"use client";
import { useEffect, useState } from "react";
import { Visitor } from "@/shared/lib";
import { ColorsModal } from "../colors-modal";
import { ThemePresetsModal } from "./theme-presets-modal";

/**
 * A new visitor is offered the ready themes once (they can switch to the advanced colors).
 * Closing either modal - with or without saving - ends the first visit: it is not shown again.
 */
export function FirstVisitThemes() {
    const [opened, setOpened] = useState<"themes" | "colors" | null>(null);

    useEffect(() => {
        // the first visit is known only in the browser (localStorage, through Visitor)
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (new Visitor().getData().firstVisit) setOpened("themes");
    }, []);

    const close = () => {
        new Visitor().setFirstVisit();
        setOpened(null);
    };

    return (
        <>
            <ThemePresetsModal open={opened === "themes"} onClose={close} onOpenAdvanced={() => setOpened("colors")} />
            <ColorsModal open={opened === "colors"} onClose={close} onOpenThemes={() => setOpened("themes")} />
        </>
    );
}
