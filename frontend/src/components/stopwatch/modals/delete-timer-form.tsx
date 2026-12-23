"use client";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/shared/shadcn-ui";
import type { TimerT } from "../hooks";

export type DeleteTimerFormPropsT = {
    onClose: () => void;
    timer: TimerT;
    onDelete: (timer: TimerT) => void;
};

/** Asks the visitor to confirm, then deletes the timer. Texts live in stopwatch.json. */
export function DeleteTimerForm({ onClose, timer, onDelete }: DeleteTimerFormPropsT): JSX.Element {
    const { t } = useTranslation("stopwatch");

    const handleConfirm = (): void => {
        onDelete(timer);
        onClose();
    };

    return (
        <div className="flex flex-col gap-4 p-2">
            <p>{t("timer_delete_question")}</p>
            <p className="wrap-break-word font-semibold" dir="auto">
                {timer.name}
            </p>
            <div className="flex flex-wrap gap-2">
                <Button type="button" variant="destructive" onClick={handleConfirm}>
                    {t("timer_delete")}
                </Button>
                <Button type="button" variant="ghost" onClick={onClose}>
                    {t("timer_cancel")}
                </Button>
            </div>
        </div>
    );
}
