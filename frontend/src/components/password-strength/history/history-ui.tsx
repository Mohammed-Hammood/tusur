"use client";

import { useTranslation } from "react-i18next";
import { Button } from "@/components/shared/shadcn-ui";
import { formatTimeOfDay } from "@/shared/lib";
import { usePasswordStrengthStore } from "../store/password-strength-store";

/** "Recent checks": level and length only, never the password. Shown inside a collapsible side card. */
export function CheckHistory() {
    const { t, i18n } = useTranslation("password-strength");
    const history = usePasswordStrengthStore((s) => s.history);
    const clearHistory = usePasswordStrengthStore((s) => s.clearHistory);

    if (history.length === 0) return <p className="text-sm text-muted-foreground">{t("history_empty")}</p>;

    return (
        <>
            <ul className="flex flex-col gap-2 text-sm">
                {history.map((item) => (
                    <li key={item.id} className="flex justify-between gap-2">
                        <span>{t(`level_${item.score}`)} · {t("history_item", { length: item.length })}</span>
                        <span className="text-muted-foreground">{formatTimeOfDay(item.checkedAt, i18n.language)}</span>
                    </li>
                ))}
            </ul>
            <Button type="button" variant="outline" size="sm" className="self-start" onClick={clearHistory}>
                {t("clear_history")}
            </Button>
        </>
    );
}
