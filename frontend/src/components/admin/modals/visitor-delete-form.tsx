"use client";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { Button } from "@/components/shared/shadcn-ui";
import { useModalBusy } from "@/components/shared/modal-shell";
import type { VisitorsFiltersTypes } from "@/shared/types";
import type { AdminVisitorT } from "../queries/visitors-api";
import { deleteVisitor } from "../actions";

export type VisitorDeleteFormPropsT = {
    onClose: () => void;
    /** The visitor to delete. */
    visitor: AdminVisitorT;
    /** Called after the visitor is deleted (the page reloads its list). */
    onDelete: () => void;
    /** The filters in use, sent with the request. */
    filters: VisitorsFiltersTypes;
};

/** Asks for a confirmation, then deletes the visitor. Texts live in admin.json. */
export function VisitorDeleteForm({ onClose, visitor, onDelete, filters }: VisitorDeleteFormPropsT): JSX.Element {
    const { t } = useTranslation("admin");

    const { token } = useAuth();
    const handleError = useApiErrorHandler();

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["admin", "visitor-delete"],
        mutationFn: () => deleteVisitor({ visitor, filters }, token),
        retry: 0,
        onSuccess: (): void => {
            onDelete();
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the visitor is being deleted.
    useModalBusy(loading);

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (loading) return;

        mutate();
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <p className="text-sm">{t("visitor_delete_question")}</p>
            <div className="flex gap-2">
                <Button type="submit" variant="destructive" disabled={loading}>
                    {t("visitor_delete_confirm")}
                </Button>
                <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
                    {t("visitor_delete_cancel")}
                </Button>
            </div>
        </form>
    );
}
