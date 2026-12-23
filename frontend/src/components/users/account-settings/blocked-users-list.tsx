"use client";
import { useTranslation } from "react-i18next";
import { Avatar, AvatarFallback, AvatarImage, Button, Skeleton } from "@/components/shared/shadcn-ui";
import { useBlockUser } from "../hooks";
import { useBlockedUsers } from "../queries";
import { USERS_NAMESPACE } from "./users-namespace";
import type { ProfilePublicTypes } from "@/shared/types";

function BlockedUser({ user }: { user: ProfilePublicTypes }) {
    const { t } = useTranslation(USERS_NAMESPACE);
    const { mutate, isPending } = useBlockUser();
    const name = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.domain;

    return (
        <li className="flex items-center gap-3">
            <Avatar className="size-10">
                <AvatarImage src={user.image?.cdn} alt="" className="object-cover" />
                <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{name}</p>
                <p className="truncate text-xs text-muted-foreground"><bdi>@{user.domain}</bdi></p>
            </div>
            <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => mutate({ handle: user.domain, block: false })}
                aria-label={`${t("unblock_user")}: ${name}`}
            >
                {t("unblock_user")}
            </Button>
        </li>
    );
}

/** The users the logged in user blocked, each with an "Unblock" button. Texts live in users.json. */
export function BlockedUsersList() {
    const { t } = useTranslation(USERS_NAMESPACE);
    const { blockedUsers, isLoading, isError, refetch } = useBlockedUsers();

    if (isLoading) return <Skeleton className="h-10 w-full" />;
    if (isError) {
        return (
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <p role="alert">{t("error_title")}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>{t("retry")}</Button>
            </div>
        );
    }
    if (blockedUsers.length === 0) return <p className="text-sm text-muted-foreground">{t("blocked_users_empty")}</p>;

    return (
        <ul className="flex flex-col gap-3">
            {blockedUsers.map((user) => <BlockedUser key={user.id} user={user} />)}
        </ul>
    );
}
