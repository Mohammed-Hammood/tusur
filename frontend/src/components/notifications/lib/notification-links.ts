import type { TFunction } from "i18next";
import { AppRoutes } from "@/shared/routes";
import type { NotificationTypes } from "../types";

/** Where a notification leads to: the comment in its article, the article, else the profile of who did it. */
export const getNotificationPath = ({ data, actor }: NotificationTypes): string => {
    if (data.article_id) {
        const article = AppRoutes.article({ article_id: data.article_id, article_slug: data.article_slug || "article" });
        // the comments section scrolls to the comment and highlights it
        return data.comment_id ? `${article}#comment-${data.comment_id}` : article;
    }
    return actor ? AppRoutes.profile({ domain: actor.domain }) : AppRoutes.notifications;
};

/** The translation key of a verb ("comment_liked" -> "verb_comment_liked"). */
export const getVerbKey = (verb: string): string => `verb_${verb}`;

/** What was done, in the language of the page (the server's English text when there is no translation). */
export const verbText = (notification: NotificationTypes, t: TFunction): string =>
    t(getVerbKey(notification.verb), { defaultValue: notification.message, rating: notification.data.rating ?? "" });

/** "Bob Smith liked your comment" in the language of the page. */
export const notificationText = (notification: NotificationTypes, t: TFunction): string => {
    const action = verbText(notification, t);
    const name = notification.actor ? `${notification.actor.first_name} ${notification.actor.last_name}`.trim() : "";
    return name ? `${name} ${action}` : action;
};
