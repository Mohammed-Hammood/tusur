"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getFormatedDateTime, timeAgo } from "@/shared/lib/datetime";
import { RiTimeLine } from "react-icons/ri";

type DateTimeElementPropsT = {
    datetimeString: string;
    showTimeIcon?: boolean;
    /** Any CSS color. Black by default. */
    color?: string;
    /** Any CSS font size. 13px by default. */
    fontSize?: string;
    /** What is shown first: "ago" ("5 minutes ago", the default) or "date" (the full date). A click switches. */
    initial?: "ago" | "date";
};

/** Shows "5 minutes ago" (in the language of the interface) or the full date; a click switches between them. */
export function DateTimeElement({ datetimeString, showTimeIcon, color, fontSize, initial = "ago" }: DateTimeElementPropsT): JSX.Element {
    const { i18n } = useTranslation();
    const [showTimeSince, setShowTimeSince] = useState<boolean>(initial === "ago");
    const datetime = getFormatedDateTime(datetimeString);
    const ago = timeAgo(datetimeString, i18n.language);

    return (
        <button
            type="button"
            // the hover shows the other form
            title={showTimeSince ? datetime : ago}
            onClick={() => setShowTimeSince((value) => !value)}
            // the caller may pass any CSS value, so these two can't be Tailwind classes
            style={{ color, fontSize }}
            className="inline-flex cursor-pointer items-center gap-1 bg-transparent p-0 text-[13px] text-inherit hover:text-highlight hover:underline"
        >
            {showTimeIcon && <RiTimeLine aria-hidden className="size-[13px] shrink-0" />}
            <time dateTime={datetimeString}>{showTimeSince ? ago : datetime}</time>
        </button>
    );
}
