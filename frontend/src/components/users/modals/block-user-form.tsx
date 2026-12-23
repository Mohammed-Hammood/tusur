"use client";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { useModalBusy } from "@/components/shared/modal-shell";
import { Button } from "@/components/shared/shadcn-ui";
import { useBlockUser } from "../hooks";
import type { ProfilePublicTypes } from "@/shared/types";

/** Translation keys (users.json) of what a block does. */
const EFFECTS = ["block_effect_profile", "block_effect_contact", "block_effect_friendship"] as const;

export type BlockUserFormPropsT = {
    onClose: () => void;
    /** The user to block. */
    user: ProfilePublicTypes;
    /** Called once the user is blocked (their page can't be shown any more). */
    onBlocked: () => void;
};

/** Says what a block does, asks the visitor to confirm, then blocks the user. Texts live in users.json. */
export function BlockUserForm({ onClose, user, onBlocked }: BlockUserFormPropsT): JSX.Element {
    const { t, i18n } = useTranslation("users");
    const { mutate, isPending } = useBlockUser({
        onDone: () => {
            toast.success(t("block_done"), { position: "top-center", rtl: i18n.dir() === "rtl" });
            onClose();
            onBlocked();
        },
    });

    // The modal shows its loader (centered, blocks the form) while the request runs.
    useModalBusy(isPending);

    return (
        <div className="flex flex-col gap-4 p-2">
            <p>
                {t("block_question")} <bdi className="font-semibold">@{user.domain}</bdi>
            </p>
            <ul className="flex list-disc flex-col gap-1 ps-5 text-sm">
                {EFFECTS.map((key) => <li key={key}>{t(key)}</li>)}
            </ul>
            <p className="text-sm text-muted-foreground">{t("block_undo_hint")}</p>
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="destructive"
                    disabled={isPending}
                    onClick={() => mutate({ handle: user.domain, block: true })}
                >
                    {t("block_user")}
                </Button>
                <Button type="button" variant="ghost" disabled={isPending} onClick={onClose}>
                    {t("cancel")}
                </Button>
            </div>
        </div>
    );
}
