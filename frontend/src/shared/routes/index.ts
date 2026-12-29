export const AppRoutes = {
    home: "/",
    myProfile: "/profile",
    /** The account settings of the logged in user: names, address, email, password, deletion. */
    profileSettings: "/profile/settings",
    images: "/images",
    articles: "/articles",
    progressTracker: "/progress-tracker",
    users: "/users",
    notifications: "/notifications",
    article: ({ article_id, article_slug }: { article_id: number | string, article_slug: string }): string => `/articles/${article_id}/${article_slug}`, //if you want to change this, then change articles path in database '/articles/article_id;
    tracker: ({ tracker_id }: { tracker_id: number }): string => `/progress-tracker/${tracker_id}`,
    profile: ({ domain }: { domain: string }): string => `/users/${domain}`,
}
