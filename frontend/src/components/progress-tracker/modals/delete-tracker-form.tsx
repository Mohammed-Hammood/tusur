"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useInvalidateTrackers } from "@/components/progress-tracker/hooks";
import { Button } from "@/components/shared/shadcn-ui";
import { useModalBusy } from "@/components/shared/modal-shell";
import { RandomCharactersVerification } from "@/components/shared/random-characters-verification";
import { AppRoutes } from "@/shared/routes";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { deleteTracker } from "../actions";
import { useTrackersHistoryStore } from "../store";
import { DefaultTrackersFilters } from "../constants";
import type { TrackersFiltersTypes, TrackerTypes } from "@/shared/types";

const CONFIRMATION_CHARACTERS = 5;

export type DeleteTrackerFormPropsT = {
    onClose: () => void;
    tracker: TrackerTypes;
    /** Detail page: clears the tracker that is open. */
    setTracker?: (value: TrackerTypes | null) => void;
    /** List page: the filters in use, so the list goes back to its first page. */
    filters?: TrackersFiltersTypes;
    setFilters?: (filters: TrackersFiltersTypes) => void;
};

/** Asks the visitor to confirm, then deletes the tracker. Texts live in progress-tracker.json. */
export function DeleteTrackerForm({ onClose, tracker, setTracker, filters, setFilters }: DeleteTrackerFormPropsT): JSX.Element {
    const { t } = useTranslation("progress-tracker");
    const router = useRouter();
    const invalidateTrackers = useInvalidateTrackers();
    const { token, profile } = useAuth();
    const removeFromHistory = useTrackersHistoryStore((state) => state.remove);
    const handleError = useApiErrorHandler();
    const [verified, setVerified] = useState<boolean>(false);

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["progress-tracker", "delete"],
        mutationFn: () => deleteTracker(tracker, filters ?? DefaultTrackersFilters, token),
        retry: 0,
        onSuccess: (): void => {
            invalidateTrackers();
            // a deleted tracker leaves the "Recently visited" list too
            if (profile) removeFromHistory(profile.id, tracker.id);
            setTracker?.(null);
            if (filters) setFilters?.({ ...filters, page: 1 });
            router.replace(AppRoutes.progressTracker);
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the tracker is being deleted.
    useModalBusy(loading);

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (!verified || loading) return;

        mutate();
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <p>{t("delete_tracker_question")}</p>
            <p className="wrap-break-word font-semibold" dir="auto">
                {tracker.title}
            </p>
            <RandomCharactersVerification
                charactersNumber={CONFIRMATION_CHARACTERS}
                reset
                onChange={({ verified }) => setVerified(verified)}
            />
            <Button type="submit" variant="destructive" disabled={!verified || loading} className="self-start">
                {t("delete")}
            </Button>
        </form>
    );
}
