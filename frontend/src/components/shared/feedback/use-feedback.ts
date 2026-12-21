"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/shared/hooks";
import { fetchFeedback, sendFeedback } from "./feedback-api";
import type { AppsNames } from "@/shared/types";

/** What the logged in user has rated (the object `objectId`), and a way to send a new rating. */
export function useFeedback(appName: AppsNames, objectId: number | undefined) {
    const { token } = useAuth();
    const queryClient = useQueryClient();
    const queryKey = ["feedback", appName, objectId ?? 0];

    const { data: feedback = [], isLoading } = useQuery({
        queryKey,
        queryFn: () => fetchFeedback(appName, objectId ?? 0, token),
        // Only logged in users have previous ratings
        enabled: Boolean(token) && objectId !== undefined,
        retry: 0,
    });

    const { mutate: send, isPending: isSending, isError, isSuccess } = useMutation({
        mutationKey: ["feedback", appName, "send"],
        mutationFn: (input: Parameters<typeof sendFeedback>[0]) => sendFeedback(input, token),
        retry: 0,
        onSuccess: (items) => {
            queryClient.setQueryData(queryKey, items);
            // the "who rated" card of the author (articles/ratings)
            void queryClient.invalidateQueries({ queryKey: ["article-raters", objectId] });
        },
    });

    return { feedback, isLoading, send, isSending, isError, isSent: isSuccess };
}
