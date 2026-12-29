"use client";
import { createElement, useCallback, useEffect, useId, useMemo, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shared/shadcn-ui";
import { useArticleCategoryName } from "../hooks";
import { cn } from "@/shared/lib/cn";
import { categoryIcon } from "./category-icons";

type Props = {
    /** The chosen category (the value sent to the API, e.g. "computer_science"). */
    value: string;
    onChange: (value: string) => void;
    /** The categories to choose from (ArticleCategories, plus the legacy one of an article being edited). */
    categories: readonly string[];
    id?: string;
    disabled?: boolean;
    className?: string;
    "aria-label"?: string;
};

/** Scrolls `list` so `el` is visible (`center`: in the middle of the list, `nearest`: only as far as needed). */
function scrollToItem(list: HTMLElement, el: HTMLElement, mode: "center" | "nearest") {
    if (mode === "center") {
        list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2;
        return;
    }
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight;
    }
}

/** The icon and the translated name of a category (names: `article_category_<name>` in articles.json). */
export function CategoryLabel({ category, className }: { category: string; className?: string }) {
    const name = useArticleCategoryName();
    return (
        <span className={cn("flex items-center gap-2", className)}>
            {/* createElement: the icon is looked up in a fixed table, not a component created during render */}
            {createElement(categoryIcon(category), { "aria-hidden": true, className: "size-4 shrink-0 opacity-70" })}
            <span className="truncate">{name(category)}</span>
        </span>
    );
}

/**
 * Category picker of the article form: a field that opens a searchable list of categories, each with its icon.
 * The texts of the picker are `category_select_*` in articles.json. The list opens above the modal; Escape closes
 * the list only.
 */
export function CategorySelect({ value, onChange, categories, id, disabled, className, "aria-label": ariaLabel }: Props) {
    const { t, i18n } = useTranslation("articles");
    const name = useArticleCategoryName();
    const uid = useId();
    const listId = `${uid}-list`;
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    // the row chosen with the keyboard or the mouse (`active` below adds the first search match to it)
    const [picked, setActive] = useState<string | null>(null);
    const [list, setList] = useState<HTMLDivElement | null>(null);

    const visible = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return [...categories];
        return categories.filter((category) => category.replaceAll("_", " ").includes(q) || name(category).toLowerCase().includes(q));
    }, [categories, search, name]);

    // while searching, the first match is the active row (so Enter picks it)
    const active = open && search && !(picked && visible.includes(picked)) ? (visible[0] ?? null) : picked;

    const changeOpen = (next: boolean) => {
        setOpen(next);
        setSearch("");
        setActive(next ? value : null);
    };

    const choose = (category: string) => {
        onChange(category);
        changeOpen(false);
    };

    const move = (to: number) => {
        if (visible.length) setActive(visible[(to + visible.length) % visible.length]);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        const at = active ? visible.indexOf(active) : -1;
        if (event.key === "ArrowDown") move(at + 1);
        else if (event.key === "ArrowUp") move(at < 0 ? visible.length - 1 : at - 1);
        else if (event.key === "Home") move(0);
        else if (event.key === "End") move(visible.length - 1);
        else if (event.key === "Enter") {
            if (active && visible.includes(active)) choose(active);
        } else return;
        event.preventDefault();
    };

    const find = useCallback((category: string) => list?.querySelector<HTMLElement>(`[data-value="${CSS.escape(category)}"]`) ?? null, [list]);

    // when the list opens, the chosen category is shown in the middle of it
    useEffect(() => {
        const el = value ? find(value) : null;
        if (list && el) scrollToItem(list, el, "center");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [list]);

    // the keyboard keeps the active row visible
    useEffect(() => {
        const el = active ? find(active) : null;
        if (list && el) scrollToItem(list, el, "nearest");
    }, [active, list, find]);

    const optionId = (category: string) => `${uid}-${visible.indexOf(category)}`;

    return (
        <Popover open={open} onOpenChange={changeOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    id={id}
                    role="combobox"
                    aria-label={ariaLabel}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-controls={open ? listId : undefined}
                    disabled={disabled}
                    className={cn(
                        "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-solid border-input bg-background px-3 py-2 text-start text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                        className,
                    )}
                >
                    {value ? <CategoryLabel category={value} className="min-w-0" /> : <span className="truncate text-muted-foreground">{t("category_select_placeholder")}</span>}
                    <ChevronsUpDown aria-hidden className="size-4 shrink-0 opacity-50" />
                </button>
            </PopoverTrigger>

            <PopoverContent
                dir={i18n.dir(i18n.language)}
                align="start"
                // inside a modal: Escape closes the list only, not the whole modal
                onKeyUp={(event) => event.stopPropagation()}
                className="z-[200] w-[var(--radix-popover-trigger-width)] p-0"
            >
                <div className="flex items-center gap-2 border-b px-3">
                    <Search aria-hidden className="size-4 shrink-0 opacity-50" />
                    <input
                        autoFocus
                        autoComplete="off"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onKeyDown={onKeyDown}
                        role="combobox"
                        aria-expanded
                        aria-controls={listId}
                        aria-activedescendant={active && visible.includes(active) ? optionId(active) : undefined}
                        aria-label={t("category_select_search")}
                        placeholder={t("category_select_search")}
                        className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                </div>

                <div ref={setList} id={listId} role="listbox" className="relative max-h-72 overflow-y-auto overscroll-contain p-1">
                    {visible.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t("category_select_empty")}</p>}
                    {visible.map((category) => (
                        <div
                            key={category}
                            id={optionId(category)}
                            role="option"
                            aria-selected={category === value}
                            data-value={category}
                            onClick={() => choose(category)}
                            onMouseMove={() => active !== category && setActive(category)}
                            className={cn("flex cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-sm", category === active && "bg-accent text-accent-foreground")}
                        >
                            <CategoryLabel category={category} className="min-w-0 flex-1" />
                            {category === value && <Check aria-hidden className="size-4 shrink-0 text-primary" />}
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}
