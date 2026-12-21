"use client";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Minus, Plus } from "lucide-react";
import { Button, Input } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";

export type PaginationFormPropsT = {
    page: number;
    totalPages: number;
    setPage: (page: number) => void;
    onClose: () => void;
};

/** Lets the visitor type (or step to) a page number and go there. Texts live in common.json. */
export function PaginationForm({ totalPages, page, setPage, onClose }: PaginationFormPropsT): JSX.Element {
    const { t } = useTranslation("common");
    const hintId = useId();
    const [value, setValue] = useState<string>(String(page));
    const inputRef = useRef<HTMLInputElement>(null);

    // Focus and select the current page so the visitor can type a number right away.
    useEffect(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
    }, []);

    const parsed = /^\d+$/.test(value.trim()) ? Number(value) : NaN;
    const isValid = Number.isInteger(parsed) && parsed >= 1 && parsed <= totalPages;
    const showError = value.trim() !== "" && !isValid;
    const range = t("pagination_range", { min: 1, max: totalPages });

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (!isValid) return;
        if (parsed !== page) setPage(parsed);
        onClose();
    };

    const step = (delta: number): void => {
        const base = isValid ? parsed : page;
        setValue(String(Math.min(Math.max(1, base + delta), totalPages)));
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4" noValidate>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{t("pagination_total_pages")}</span>
                <strong className="tabular-nums text-foreground">{totalPages}</strong>
            </div>

            <div className="flex flex-col gap-1.5">
                {/* The digits and the − / + buttons keep their order in right-to-left languages too. */}
                <div className="flex gap-1.5" dir="ltr">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="shrink-0"
                        onClick={() => step(-1)}
                        disabled={isValid && parsed <= 1}
                        aria-label={t("pagination_previous_page")}
                        title={t("pagination_previous_page")}
                    >
                        <Minus className="size-4" aria-hidden />
                    </Button>
                    <Input
                        ref={inputRef}
                        value={value}
                        onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
                        onKeyDown={(e) => {
                            if (e.key === "ArrowUp") { e.preventDefault(); step(1); }
                            if (e.key === "ArrowDown") { e.preventDefault(); step(-1); }
                        }}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={String(totalPages).length}
                        placeholder={range}
                        className="text-center tabular-nums"
                        aria-label={t("pagination_move_to_page")}
                        aria-invalid={showError}
                        aria-describedby={hintId}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="shrink-0"
                        onClick={() => step(1)}
                        disabled={isValid && parsed >= totalPages}
                        aria-label={t("pagination_next_page")}
                        title={t("pagination_next_page")}
                    >
                        <Plus className="size-4" aria-hidden />
                    </Button>
                </div>
                <p
                    id={hintId}
                    role={showError ? "alert" : undefined}
                    className={cn("min-h-4 text-xs", showError ? "text-destructive" : "text-muted-foreground")}
                >
                    {showError ? t("pagination_invalid_page", { min: 1, max: totalPages }) : range}
                </p>
            </div>

            <div className="flex gap-2">
                <Button type="submit" disabled={!isValid}>
                    {t("pagination_move")}
                </Button>
                <Button type="button" variant="ghost" onClick={onClose}>
                    {t("pagination_cancel")}
                </Button>
            </div>
        </form>
    );
}
