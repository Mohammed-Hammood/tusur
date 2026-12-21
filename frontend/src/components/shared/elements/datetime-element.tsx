"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getFormatedDateTime, timeAgo } from "@/shared/lib";
import { RiTimeLine } from "react-icons/ri";

type DateTimeElementPropsT = {
    datetimeString: string;
    showTimeIcon?: boolean;
    /** Any CSS color. Black by default. */
    color?: string;
    /** Any CSS font size. 13px by default. */
    fontSize?: string;
};

/** Shows "5 minutes ago"; a click switches it to the full date. */
export function DateTimeElement({ datetimeString, showTimeIcon, color, fontSize }: DateTimeElementPropsT): JSX.Element {
    const { i18n } = useTranslation();
    const [showTimeSince, setShowTimeSince] = useState<boolean>(true);
    const datetime = getFormatedDateTime(datetimeString);

    return (
        <button
            type="button"
            title={datetime}
            onClick={() => setShowTimeSince((value) => !value)}
            // the caller may pass any CSS value, so these two can't be Tailwind classes
            style={{ color, fontSize }}
            className="inline-flex cursor-pointer items-center gap-1 bg-transparent p-0 text-[13px] text-black hover:text-[var(--main-color)] hover:underline"
        >
            {showTimeIcon && <RiTimeLine aria-hidden className="size-[13px] shrink-0" />}
            {showTimeSince ? timeAgo(datetimeString, i18n.language) : datetime}
        </button>
    );
}
