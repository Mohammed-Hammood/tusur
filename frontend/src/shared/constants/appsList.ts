import { TApp } from "@/shared/types";
import { AppsImages } from "./images";
import { AppRoutes } from "@/shared/routes";


/**
 * Apps list.
 * - `title` and `description` are i18n keys (the key itself is the fallback text).
 */
export const Apps: TApp[] = [
    {
        id: 1,
        title: "articles_app_title",
        path: AppRoutes.articles,
        image: AppsImages.articles,
        icon: "articles",
        is_public: true,
        description: "articles_app_description",
    },
    {
        id: 4,
        title: "images_app_title",
        path: AppRoutes.images,
        image: AppsImages.images,
        icon: "gallery",
        is_public: true,
        description: "images_app_description",
    },
    {
        id: 6,
        title: "progress_tracker_app_title",
        path: AppRoutes.progressTracker,
        image: AppsImages.progressTracker,
        icon: "progress",
        is_public: true,
        description: "progress_tracker_app_description",
    },
];


/** Apps the current visitor may see (non-public apps are for admins only). */
export const getVisibleApps = (isAdmin: boolean): TApp[] =>
    Apps.filter((app) => app.is_public || isAdmin);

