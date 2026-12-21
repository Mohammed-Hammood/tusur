"use client";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/shared/shadcn-ui";

export type ResetTimerFormPropsT = {
    onClose: () => void;
    reset: () => void;
};

/** Asks the visitor to confirm, then resets the time of the active task. Texts live in progress-tracker.json. */
export function ResetTimerForm({ onClose, reset }: ResetTimerFormPropsT): JSX.Element {
    const { t } = useTranslation("progress-tracker");

    const handleConfirm = (): void => {
        reset();
        onClose();
    };

    return (
        <div className="flex flex-col gap-4 p-2">
            <p>{t("reset_time_question")}</p>
            <Button type="button" onClick={handleConfirm} className="self-start">
                {t("confirm")}
            </Button>
        </div>
    );
}
