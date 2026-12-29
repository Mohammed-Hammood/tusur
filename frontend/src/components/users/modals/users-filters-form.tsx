"use client";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui";
import type { UsersFiltersTypes } from "@/shared/types";

/** How many users a page can show. */
const LIMITS = [10, 50, 100] as const;

export type UsersFiltersFormPropsT = {
    onClose: () => void;
    filters: UsersFiltersTypes;
    setFilters: (filters: UsersFiltersTypes) => void;
    resetFilters: () => void;
};

/** Order, page size and search by name. The filters are applied when the visitor presses "Apply". Texts live in users.json. */
export function UsersFiltersForm({ onClose, filters, setFilters, resetFilters }: UsersFiltersFormPropsT): JSX.Element {
    const { t } = useTranslation("users");
    const [limit, setLimit] = useState<number>(filters.limit);
    const [order, setOrder] = useState<UsersFiltersTypes["order"]>(filters.order);
    const [query, setQuery] = useState<string>(filters.query);

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setFilters({ ...filters, limit, order, query: query.trim(), page: 1 });
        onClose();
    };

    const handleReset = (): void => {
        resetFilters();
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="users-filters-order">{t("order_label")}</Label>
                <Select value={order} onValueChange={(value) => setOrder(value as UsersFiltersTypes["order"])}>
                    <SelectTrigger id="users-filters-order">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="z-[200]">
                        <SelectItem value="id">{t("order_oldest")}</SelectItem>
                        <SelectItem value="-id">{t("order_newest")}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="users-filters-limit">{t("per_page_label")}</Label>
                <Select value={String(limit)} onValueChange={(value) => setLimit(Number(value))}>
                    <SelectTrigger id="users-filters-limit">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="z-[200]">
                        {LIMITS.map((item) => (
                            <SelectItem key={item} value={String(item)}>
                                {t("per_page_chip", { count: item })}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="users-filters-query">{t("search_label")}</Label>
                <Input
                    id="users-filters-query"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={t("search_placeholder")}
                    title={t("search_placeholder")}
                />
            </div>

            <div className="flex gap-2">
                <Button type="submit">{t("filters_apply")}</Button>
                <Button type="button" variant="ghost" onClick={handleReset}>
                    {t("reset_filters")}
                </Button>
            </div>
        </form>
    );
}
