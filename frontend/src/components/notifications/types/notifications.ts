import type { ProfilePublicTypes } from "@/shared/types";

/** What a notification is about (backend/notifications/models.py `Notification.Verb`). */
export type NotificationVerbT =
    | "post_liked"
    | "post_commented"
    | "comment_liked"
    | "friend_request"
    | "friend_accepted"
    | "game3x_invite"
    | "game3x_accepted"
    | "game3x_declined"
    | "article_commented"
    | "comment_replied"
    | "article_comment_liked";

/** A notification of the new API, with its actor in the shape of a public profile. */
export type NotificationTypes = {
    id: number;
    verb: NotificationVerbT | (string & {});
    /** The text of the server ("liked your post"): shown when there is no translation for the verb. */
    message: string;
    /** Who did it (null: the system). */
    actor: ProfilePublicTypes | null;
    /** "post", "comment", "articlecomment", "profile", "match" (or "" when it is about nothing in particular). */
    target_type: string;
    target_id: number | null;
    /**
     * What is needed to show and link it: `post_id` or `article_id` (+ `article_slug`), `comment_id`, `excerpt`,
     * `handle`, `match_id` (a 3X game).
     */
    data: {
        post_id?: number;
        article_id?: number;
        article_slug?: string;
        comment_id?: number;
        excerpt?: string;
        handle?: string;
        match_id?: number;
    };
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
