import type { ProfilePublicTypes } from "@/shared/types";

/** What a notification is about (backend/notifications/models.py `Notification.Verb`). */
export type NotificationVerbT = "article_commented" | "comment_replied" | "comment_liked" | "article_rated";

/** A notification of the new API, with its actor in the shape of a public profile. */
export type NotificationTypes = {
    id: number;
    verb: NotificationVerbT | (string & {});
    /** The text of the server ("liked your post"): shown when there is no translation for the verb. */
    message: string;
    /** Who did it (null: the system). */
    actor: ProfilePublicTypes | null;
    /** "article" or "articlecomment" (or "" when it is about nothing in particular). */
    target_type: string;
    target_id: number | null;
    /** What is needed to show and link it: the article, the comment, a short excerpt, the rating (1-5). */
    data: { article_id?: number; article_slug?: string; comment_id?: number; excerpt?: string; rating?: number };
    is_read: boolean;
    created_at: string;
};

export type NotificationsInitialStateTypes = {
    /** The loaded notifications, newest first. */
    notifications: NotificationTypes[];
    /** All the unread notifications of the user (not only the loaded ones). */
    unread_notifications_count: number;
    /** All the notifications of the user. */
    total_count: number;
    /** Older notifications can be loaded (`loadOlder`). */
    has_more: boolean;
};
