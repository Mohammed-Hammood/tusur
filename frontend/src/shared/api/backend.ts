/**
 * Types of the new API (backend/) and adapters to the shapes the frontend already uses.
 * The profile of the new API (`handle`, `avatar.src`, ...) becomes a `ProfileTypes` (`domain`, `image.cdn`, ...),
 * so every component that shows a user keeps working while the apps move to the new API one by one.
 */
import type { ArticleTypes, ImageTypes, ProfilePublicTypes, ProfileTypes } from "@/shared/types";

export const DEFAULT_AVATAR = "/images/default-avatar.svg";

export type BackendImageT = { id: number; title: string; src: string };

/** An image of the Images app (GET /images): the brief image and its details. */
export type BackendGalleryImageT = BackendImageT & {
    description: string;
    source: string;
    category: string;
    in_gallery: boolean;
    tags: { id: number; name: string }[];
    /** The user who added it (null: added by the site). */
    owner_id: number | null;
    created_at: string;
};

/** A user as the author of something (an article, a shared tracker...). */
export type BackendAuthorT = {
    id: number;
    handle: string;
    full_name: string;
    avatar: BackendImageT | null;
};

/** GET /profiles/me (and the `profile` of login / register). */
export type BackendMyProfileT = {
    id: number;
    handle: string;
    full_name: string;
    first_name: string;
    last_name: string;
    patronymic: string;
    bio: string;
    avatar: BackendImageT | null;
    cover: BackendImageT | null;
    settings: Record<string, unknown>;
    created_at: string;
    email: string;
    is_email_verified: boolean;
    is_staff: boolean;
    is_superuser: boolean;
    gender: string;
    birthday: string | null;
    edit_mode: boolean;
    next_handle_change: string | null;
};

/** A profile in a list: GET /profiles (any logged in user may list them, not only admins). */
export type BackendProfileCardT = BackendAuthorT & {
    first_name: string;
    last_name: string;
    bio: string;
};

/** GET /profiles/{handle}: a profile as anyone sees it. */
export type BackendPublicProfileT = BackendProfileCardT & {
    patronymic: string;
    cover: BackendImageT | null;
    settings: Record<string, unknown>;
    created_at: string;
};

export type BackendPageT<T> = { items: T[]; count: number };

export type BackendAuthT = { token: string; profile: BackendMyProfileT };

export const toImage = (image: BackendImageT | null, fallback: string): ImageTypes => ({
    id: image?.id ?? 0,
    title: image?.title ?? "",
    cdn: image?.src ?? fallback,
    source: "",
    update: "",
    timestamp: "",
    allowed_users: "all",
    category: "other",
    tags: [],
});

const settingsOf = (settings: Record<string, unknown>): ProfileTypes["settings"] => ({
    background_image_position_y: Number(settings?.background_image_position_y ?? 0),
});

/** The logged in user's profile, in the frontend's shape. */
export function toProfile(p: BackendMyProfileT): ProfileTypes {
    return {
        id: p.id,
        gender: p.gender,
        user: { id: p.id, email: p.email, is_superuser: p.is_superuser, is_staff: p.is_staff, is_active: true },
        domain: p.handle,
        domain_last_updated: p.next_handle_change ?? "",
        first_name: p.first_name || p.full_name,
        patronymic: p.patronymic,
        last_name: p.last_name,
        birthday: p.birthday ?? "",
        edit_mode: p.edit_mode,
        background_image: toImage(p.cover, ""),
        settings: settingsOf(p.settings),
        image: toImage(p.avatar, DEFAULT_AVATAR),
        description: p.bio,
        last_modified: p.created_at,
        time_created: p.created_at,
    };
}

/** Another user (an author), in the shape of a public profile. */
export function toPublicProfile(a: BackendAuthorT): ProfilePublicTypes {
    const [first_name, ...rest] = (a.full_name || a.handle).split(" ");
    return {
        id: a.id,
        user: a.id,
        first_name,
        last_name: rest.join(" "),
        domain: a.handle,
        image: toImage(a.avatar, DEFAULT_AVATAR),
        background_image: toImage(null, ""),
        settings: { background_image_position_y: 0 },
    };
}

/** A user of a list (the users page), in the shape of a public profile. */
export function toProfileCard(p: BackendProfileCardT): ProfilePublicTypes {
    return {
        ...toPublicProfile(p),
        first_name: p.first_name || p.full_name || p.handle,
        last_name: p.last_name,
        description: p.bio,
    };
}

/** The profile page of another user. */
export function toPublicProfileFull(p: BackendPublicProfileT): ProfilePublicTypes {
    return {
        ...toProfileCard(p),
        patronymic: p.patronymic,
        background_image: toImage(p.cover, ""),
        settings: settingsOf(p.settings),
    };
}

/** An article of the new API: the list item (GET /articles); the detail adds `author`, `content`, `content_html`. */
export type BackendArticleT = {
    id: number;
    title: string;
    slug: string;
    summary: string;
    category: string;
    language: string;
    cover: BackendImageT | null;
    tags: { id: number; name: string }[];
    is_public: boolean;
    /** The id of the author (also in the list items, which have no `author`); null when the user was deleted. */
    author_id: number | null;
    /** Both are null for everybody but the author and the admins. */
    rating: number | null;
    ratings_count: number | null;
    created_at: string;
    updated_at: string;
    author?: BackendAuthorT | null;
    content?: string;
    content_html?: string;
};

/** The author of an article that has none (the user was deleted). */
const NO_AUTHOR: BackendAuthorT = { id: 0, handle: "", full_name: "", avatar: null };

/** An article of the new API, in the frontend's shape. */
export function toArticle(a: BackendArticleT): ArticleTypes & { slug: string; rating: number | null; ratings_count: number | null } {
    const author = a.author ?? { ...NO_AUTHOR, id: a.author_id ?? 0 };
    return {
        id: a.id,
        title: a.title,
        slug: a.slug,
        category: a.category,
        summary: a.summary,
        appName: "articles",
        language: a.language as LocaleT,
        content: a.content ?? "",
        content_html: a.content_html ?? "",
        user: { id: author.id, profile: toPublicProfile(author) },
        is_public: a.is_public,
        path: `/articles/${a.id}/${encodeURIComponent(a.slug || "article")}`,
        image: a.cover ? toImage(a.cover, "") : null,
        images: [],
        tags: a.tags.map((tag) => ({ id: tag.id, title: tag.name })),
        timestamp: a.created_at,
        update: a.updated_at,
        type: "article",
        rating: a.rating,
        ratings_count: a.ratings_count,
    };
}

/** An image of the gallery of the new API, in the frontend's shape. */
export function toGalleryImage(image: BackendGalleryImageT): ImageTypes {
    return {
        ...toImage(image, ""),
        description: image.description,
        source: image.source,
        category: image.category,
        // the old API's visibility: everybody, or admins only (not in the gallery)
        allowed_users: image.in_gallery ? "all" : "admin",
        in_gallery: image.in_gallery,
        owner_id: image.owner_id,
        tags: image.tags.map((tag) => ({ id: tag.id, title: tag.name })),
        timestamp: image.created_at,
        update: image.created_at,
    };
}
