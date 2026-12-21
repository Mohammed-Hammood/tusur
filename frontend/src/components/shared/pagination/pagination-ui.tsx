"use client"
import { useRef, useState } from 'react';
import { RiArrowLeftDoubleLine, RiArrowLeftSLine, RiArrowRightDoubleLine, RiArrowRightSLine } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import type { AppsNames } from "@/shared/types";
import { PaginationModal } from "@/components/shared/modals/pagination-modal";
import { useTranslation } from "react-i18next";

const navButton = "h-9 min-w-9 px-2.5 rounded-lg border-[var(--borderColor)] bg-[var(--white)] text-inherit shadow-none transition-all hover:border-[var(--main-color)] hover:bg-[var(--main-color)] hover:text-white hover:shadow-md active:scale-95 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[var(--borderColor)] disabled:hover:bg-[var(--white)] disabled:hover:text-inherit disabled:hover:shadow-none disabled:active:scale-100 [&_svg]:size-[13px]";
const pageButton = "h-9 gap-1.5 px-3.5 rounded-lg border-[var(--borderColor)] bg-[var(--white)] text-inherit font-normal tabular-nums shadow-none transition-all hover:border-[var(--main-color)] hover:bg-[var(--main-color)]/10 hover:text-inherit hover:shadow-md active:scale-95 disabled:pointer-events-auto disabled:cursor-default disabled:opacity-45 disabled:hover:border-[var(--borderColor)] disabled:hover:bg-[var(--white)] disabled:hover:shadow-none disabled:active:scale-100";

interface Props {
    /** Kept for backward compatibility with existing call sites; no longer required. */
    queryset?: any[];
    page: number;
    limit: number;
    totalCount: number;
    setPage: (page: number) => void;
    /** Kept for backward compatibility with existing call sites; no longer required. */
    appName?: AppsNames;
    disabled?: boolean;
}

export function Pagination(props: Props) {
    const { totalCount, page, limit, setPage, disabled } = props;
    const [paginationModal, setPaginationModal] = useState<boolean>(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const { t, i18n } = useTranslation("common");
    const ltr = !['arabic', 'ar', 'fa'].includes(i18n.language);

    // Derived values. Page is clamped so a stale/out-of-range `page` never breaks the controls.
    const totalPages = Math.max(1, Math.ceil(totalCount / Math.max(1, limit)));
    const currentPage = Math.min(Math.max(1, page || 1), totalPages);
    const isFirstPage = currentPage <= 1;
    const isLastPage = currentPage >= totalPages;
    const startItem = totalCount === 0 ? 0 : (currentPage - 1) * limit + 1;
    const endItem = Math.min(currentPage * limit, totalCount);

    const goTo = (target: number): void => {
        const next = Math.min(Math.max(1, target), totalPages);
        if (!disabled && next !== currentPage) setPage(next);
    }

    const closeModal = (): void => {
        setPaginationModal(false);
        // Return focus to the control that opened the dialog.
        requestAnimationFrame(() => triggerRef.current?.focus());
    }

    // "first / previous" point to the start of the reading direction, "next / last" to its end
    const FirstIcon = ltr ? RiArrowLeftDoubleLine : RiArrowRightDoubleLine;
    const PreviousIcon = ltr ? RiArrowLeftSLine : RiArrowRightSLine;
    const NextIcon = ltr ? RiArrowRightSLine : RiArrowLeftSLine;
    const LastIcon = ltr ? RiArrowRightDoubleLine : RiArrowLeftDoubleLine;

    return (
        <>
            <nav className="flex w-full select-none flex-wrap items-center justify-center gap-1.5 p-[5px] text-[13px]" aria-label={t("pagination_navigation")}>
                <Button
                    type="button"
                    variant="outline"
                    className={navButton}
                    title={t("pagination_first_page")}
                    aria-label={t("pagination_first_page")}
                    onClick={() => goTo(1)}
                    disabled={disabled || isFirstPage}
                >
                    <FirstIcon aria-hidden />
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    className={navButton}
                    title={t("pagination_previous_page")}
                    aria-label={t("pagination_previous_page")}
                    onClick={() => goTo(currentPage - 1)}
                    disabled={disabled || isFirstPage}
                >
                    <PreviousIcon aria-hidden />
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    ref={triggerRef}
                    className={pageButton}
                    title={totalCount > 0
                        ? t("pagination_items_title", { start: startItem, end: endItem, total: totalCount })
                        : t("pagination_move_hint")}
                    aria-haspopup="dialog"
                    aria-label={t("pagination_page_of_aria", { current: currentPage, total: totalPages })}
                    onClick={() => setPaginationModal(true)}
                    disabled={disabled || totalPages === 1}
                >
                    <span className="font-bold text-[var(--main-color)]">{currentPage}</span>
                    <span className="opacity-70">{t("pagination_of_total", { total: totalPages })}</span>
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    className={navButton}
                    title={t("pagination_next_page")}
                    aria-label={t("pagination_next_page")}
                    onClick={() => goTo(currentPage + 1)}
                    disabled={disabled || isLastPage}
                >
                    <NextIcon aria-hidden />
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    className={navButton}
                    title={t("pagination_last_page")}
                    aria-label={t("pagination_last_page")}
                    onClick={() => goTo(totalPages)}
                    disabled={disabled || isLastPage}
                >
                    <LastIcon aria-hidden />
                </Button>
            </nav>
            <PaginationModal
                open={paginationModal}
                onClose={closeModal}
                page={currentPage}
                totalPages={totalPages}
                setPage={setPage}
            />
        </>
    )
}
