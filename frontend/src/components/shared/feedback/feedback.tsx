"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, Star } from "lucide-react";
import { Button, Card } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import type { AppsNames, ArticleTypes, GameTypes, MovieTypes, ToolTypes } from "@/shared/types";
import { useFeedback } from "./use-feedback";
import { useAuth } from "@/components/shared/hooks";

type Props = {
    appName: AppsNames;
    object: ArticleTypes | ToolTypes | GameTypes | MovieTypes | null;
};

const NAMESPACE = "feedback";

/** Translation keys of the reactions, from the worst (1 star) to the best (5 stars) */
const REACTIONS = ["awful", "bad", "ok", "good", "amazing"] as const;

/** Asks the visitor to rate an object (an article, a movie, …) from 1 to 5 stars, once. */
export function Feedback({ appName, object }: Props) {
    const { t } = useTranslation(NAMESPACE);
    const { feedback, isLoading, send, isSending, isError, isSent } = useFeedback(appName, object?.id);
    const [rating, setRating] = useState(0);
    const [hovered, setHovered] = useState(0);

    const { isAuthenticated } = useAuth();
    // the API keeps one rating per user: only logged in users rate
    if (!object || isLoading || !isAuthenticated) return null;

    const hasRated = isSent || feedback.some((item) => item.object === object.id);

    if (hasRated) {
        return (
            <Card role="status" className="flex min-h-[183px] items-center justify-center p-4 text-center">
                <p>{t("thanks")}</p>
            </Card>
        );
    }

    // While the pointer is over a star, show what that star would select
    const highlighted = hovered || rating;

    return (
        <Card className="flex min-h-[183px] flex-col items-center justify-center gap-5 p-4">
            <p id="feedback-question">{t("question")}</p>

            <div
                role="radiogroup"
                aria-labelledby="feedback-question"
                className="flex gap-1 sm:gap-2"
                onMouseLeave={() => setHovered(0)}
            >
                {REACTIONS.map((reaction, index) => {
                    const value = index + 1;
                    const isFilled = value <= highlighted;
                    return (
                        <button
                            key={reaction}
                            type="button"
                            role="radio"
                            aria-checked={rating === value}
                            aria-label={t(reaction)}
                            title={t(reaction)}
                            disabled={isSending}
                            onClick={() => setRating(value)}
                            onMouseEnter={() => setHovered(value)}
                            onFocus={() => setHovered(value)}
                            onBlur={() => setHovered(0)}
                            className="rounded-full p-1 outline-hidden transition-transform hover:scale-125 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-transparent"
                        >
                            <Star
                                aria-hidden
                                className={cn(
                                    "size-6 sm:size-8",
                                    isFilled ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                                )}
                            />
                        </button>
                    );
                })}
            </div>

            {isError && (
                <p role="alert" className="text-sm font-medium text-destructive">
                    {t("error")}
                </p>
            )}

            <Button
                type="button"
                disabled={rating === 0 || isSending}
                onClick={() => send({ appName, object, rating })}
            >
                {isSending && <Loader2 className="me-2 size-4 animate-spin" />}
                {t(isSending ? "submitting" : "submit")}
            </Button>
        </Card>
    );
}
