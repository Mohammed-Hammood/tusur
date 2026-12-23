"use client";
import { useTranslation } from "react-i18next";
import { PeopleSearch } from "@/components/shared/people-search";
import { useMatchActions } from "../hooks";
import type { MatchT } from "../types";

export type Game3XInviteFormPropsT = {
    onClose: () => void;
    /** The invitation was sent (or the two already had an open game): shows that match. */
    onInvited: (match: MatchT) => void;
};

/** Picks the user to play with (the friends are listed first) and sends the invitation. Texts live in 3x.json. */
export function Game3XInviteForm({ onClose, onInvited }: Game3XInviteFormPropsT): JSX.Element {
    const { t } = useTranslation("3x");
    const { invite } = useMatchActions();

    return (
        <div className="flex flex-col gap-3 text-card-foreground" aria-busy={invite.isPending}>
            <p className="text-sm text-muted-foreground">{t("invite_hint")}</p>
            <PeopleSearch
                withFriends
                onSelect={(person) => {
                    if (invite.isPending) return;
                    invite.mutate(person.domain, {
                        onSuccess: (match) => {
                            onInvited(match);
                            onClose();
                        },
                    });
                }}
            />
        </div>
    );
}
