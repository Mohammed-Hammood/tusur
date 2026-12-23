"use client";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/shared/shadcn-ui";

export type ResetStopwatchFormPropsT = {
    onClose: () => void;
    reset: () => void;
};

/** Asks the visitor to confirm, then resets the time of the active timer. Texts live in stopwatch.json. */
export function ResetStopwatchForm({ onClose, reset }: ResetStopwatchFormPropsT): JSX.Element {
    const { t } = useTranslation("stopwatch");

    const handleConfirm = (): void => {
        reset();
        onClose();
    };

    return (
        <div className="flex flex-col gap-4 p-2">
            <p>{t("timer_reset_question")}</p>
            <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={handleConfirm}>
                    {t("timer_confirm")}
                </Button>
                <Button type="button" variant="ghost" onClick={onClose}>
                    {t("timer_cancel")}
                </Button>
            </div>
        </div>
    );
}
