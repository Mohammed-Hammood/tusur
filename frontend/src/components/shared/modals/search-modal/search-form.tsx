"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/shared/shadcn-ui/button";
import { Input } from "@/components/shared/shadcn-ui/input";
import { AppRoutes } from "@/shared/routes";

export type SearchFormPropsT = {
    /** Closes the modal the form is in (pass the `close` of the ModalShell). */
    onClose: () => void;
    /** The text of the last search. */
    query: string;
    setQuery: (value: string) => void;
};

/** The search box of the sidebar: opens the search page with the typed text. Texts live in common.json. */
export function SearchForm({ onClose, query, setQuery }: SearchFormPropsT): JSX.Element {
    const { t } = useTranslation("common");
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [inputValue, setInputValue] = useState<string>(query);

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        const trimmed = inputValue.trim();
        if (trimmed.length === 0) return;
        setQuery(trimmed);
        router.replace(AppRoutes.search({ query: trimmed.replaceAll(" ", "+") }));
        onClose();
    };

    const handleClear = (): void => {
        setInputValue("");
        setQuery("");
        inputRef.current?.focus();
    };

    return (
        <form onSubmit={handleSubmit} role="search" className="flex flex-col gap-3 p-3">
            <Input
                ref={inputRef}
                type="search"
                value={inputValue}
                maxLength={100}
                placeholder={t("search_placeholder")}
                aria-label={t("search_placeholder")}
                onChange={(e) => setInputValue(e.target.value)}
                autoFocus
            />
            <div className="flex gap-1">
                <Button type="submit" disabled={inputValue.trim().length === 0}>
                    {t("search_submit")}
                </Button>
                <Button type="button" variant="ghost" onClick={handleClear} disabled={inputValue.length === 0}>
                    {t("search_clear")}
                </Button>
            </div>
        </form>
    );
}
