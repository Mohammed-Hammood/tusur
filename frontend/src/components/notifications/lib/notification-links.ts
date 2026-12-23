import type { TFunction } from "i18next";
import { AppRoutes } from "@/shared/routes";
import type { NotificationTypes } from "../types";

/** Where a notification leads to: the 3X game, the post or article (and comment), else the profile of who did it. */
export const getNotificationPath = ({ data, actor }: NotificationTypes): string => {
    // the game page shows the invitation (Accept / Decline) and the game
    if (data.match_id) return `${AppRoutes.game3x}?match=${data.match_id}`;
    if (data.post_id && data.comment_id) return AppRoutes.post({ post_id: data.post_id, params: `comment=${data.comment_id}` });
    if (data.post_id) return AppRoutes.post({ post_id: data.post_id });
    if (data.article_id) {
        const article = AppRoutes.article({ article_id: data.article_id, article_slug: data.article_slug || "article" });
        // the comments section scrolls to the comment and highlights it
        return data.comment_id ? `${article}#comment-${data.comment_id}` : article;
    }
    const handle = data.handle ?? actor?.domain;
    return handle ? AppRoutes.profile({ domain: handle }) : AppRoutes.notifications;
};

/** The translation key of a verb ("post_liked" -> "verb_post_liked"). */
export const getVerbKey = (verb: string): string => `verb_${verb}`;

/** "Bob Smith liked your post" in the language of the page (the server's English text when there is no translation). */
export const notificationText = (notification: NotificationTypes, t: TFunction): string => {
    const action = t(getVerbKey(notification.verb), { defaultValue: notification.message });
    const name = notification.actor ? `${notification.actor.first_name} ${notification.actor.last_name}`.trim() : "";
    return name ? `${name} ${action}` : action;
};
