/**
 * Types of the new API (backend/) and adapters to the shapes the frontend already uses.
 * The profile of the new API (`handle`, `avatar.src`, ...) becomes a `ProfileTypes` (`domain`, `image.cdn`, ...),
 * so every component that shows a user keeps working while the apps move to the new API one by one.
 */
import type { ArticleTypes, FriendshipStateT, ImageTypes, PostCommentTypes, PostReactionT, PostTypes, PostVisibilityT, ProfilePublicTypes, ProfileTypes, QuoteTypes } from "@/shared/types";

export const DEFAULT_AVATAR = "/images/default-avatar.svg";

export type BackendImageT = { id: number; title: string; src: string };

/** An image of the Images app (GET /images): the brief image and its details. */
export type BackendGalleryImageT = BackendImageT & {
    description: string;
    source: string;
    category: string;
    in_gallery: boolean;
    tags: { id: number; name: string }[];
    created_at: string;
};

export type BackendQuoteT = {
    id: number;
    text: string;
    author: { id: number; name: string; translations?: { language: string; name: string }[] } | null;
    description?: string;
    language: string;
    category: string;
    tags?: { id: number; name: string }[];
    image?: BackendImageT | null;
    is_public?: boolean;
    created_at?: string;
    likes_count?: number;
    liked?: boolean;
    translations?: { language: string; text: string; description: string }[];
};

/** A user as the author of something (a message, a post...). */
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
    cover_position_y: number;
    show_quote: boolean;
    quote: BackendQuoteT | null;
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
    /** In the users list: the friendship of the logged in user with this user. */
    friendship?: FriendshipStateT;
};

/** GET /profiles/{handle}: a profile as anyone sees it. */
export type BackendPublicProfileT = BackendProfileCardT & {
    patronymic: string;
    cover: BackendImageT | null;
    cover_position_y: number;
    show_quote: boolean;
    quote: BackendQuoteT | null;
    created_at: string;
    friendship: FriendshipStateT;
    friends_count: number;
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
        cover_position_y: p.cover_position_y,
        friends: [],
        posts_visibility: true,
        image: toImage(p.avatar, DEFAULT_AVATAR),
        description: p.bio,
        last_modified: p.created_at,
        time_created: p.created_at,
        is_quote_visible: p.show_quote,
        quote_id: p.quote?.id ?? 0,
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
        is_quote_visible: false,
        quote_id: 0,
        cover_position_y: 0,
    };
}

/** A user of a list (the users page), in the shape of a public profile. */
export function toProfileCard(p: BackendProfileCardT): ProfilePublicTypes {
    return {
        ...toPublicProfile(p),
        first_name: p.first_name || p.full_name || p.handle,
        last_name: p.last_name,
        description: p.bio,
        ...(p.friendship ? { friendship: p.friendship } : {}),
    };
}

/** The profile page of another user. */
export function toPublicProfileFull(p: BackendPublicProfileT): ProfilePublicTypes {
    return {
        ...toProfileCard(p),
        patronymic: p.patronymic,
        background_image: toImage(p.cover, ""),
        cover_position_y: p.cover_position_y,
        is_quote_visible: p.show_quote,
        quote_id: p.quote?.id ?? 0,
        friendship: p.friendship,
        friends_count: p.friends_count,
    };
}

/** A quote of the new API, in the frontend's shape. */
export function toQuote(q: BackendQuoteT): QuoteTypes {
    const [first_name, ...rest] = (q.author?.name ?? "").split(" ");
    return {
        id: q.id,
        quote: q.text,
        author: {
            id: q.author?.id ?? 0,
            first_name,
            last_name: rest.join(" "),
            timestamp: "",
            update: "",
            translations: q.author?.translations ?? [],
        },
        tags: (q.tags ?? []).map((tag) => ({ id: tag.id, title: tag.name })),
        image: q.image ? toImage(q.image, "") : null,
        description: q.description,
        category: q.category,
        // the code of the new API ("ar"), as the shared language select uses it
        language: q.language,
        is_public: q.is_public ?? true,
        timestamp: q.created_at ?? "",
        update: q.created_at ?? "",
        likes_count: q.likes_count ?? 0,
        liked: q.liked ?? false,
        translations: q.translations ?? [],
    };
}

type BackendReactionsT = { likes: number; dislikes: number; my_reaction: PostReactionT };

export type BackendPostT = BackendReactionsT & {
    id: number;
    author: BackendAuthorT;
    title: string;
    body: string;
    category: string;
    visibility: PostVisibilityT;
    images: BackendImageT[];
    comments_count: number;
    created_at: string;
    updated_at: string;
};

export type BackendCommentT = BackendReactionsT & {
    id: number;
    post_id: number;
    author: BackendAuthorT;
    body: string;
    created_at: string;
    updated_at: string;
};

const toUser = (author: BackendAuthorT) => ({ id: author.id, profile: toPublicProfile(author) });

/** A post of the new API, in the frontend's shape. */
export function toPost(p: BackendPostT): PostTypes {
    return {
        id: p.id,
        title: p.title,
        description: p.body,
        images: p.images.map((image) => toImage(image, "")),
        user: toUser(p.author),
        timestamp: p.created_at,
        update: p.updated_at,
        category: p.category,
        likes: p.likes,
        dislikes: p.dislikes,
        my_reaction: p.my_reaction,
        visibility: p.visibility,
        comments_count: p.comments_count,
    };
}

/** A comment of the new API, in the frontend's shape. */
export function toComment(c: BackendCommentT): PostCommentTypes {
    return {
        id: c.id,
        comment: c.body,
        user: toUser(c.author),
        timestamp: c.created_at,
        update: c.updated_at,
        likes: c.likes,
        dislikes: c.dislikes,
        my_reaction: c.my_reaction,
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
    rating: number | null;
    ratings_count: number;
    created_at: string;
    updated_at: string;
    author?: BackendAuthorT | null;
    content?: string;
    content_html?: string;
};

/** The author of an article that has none (the user was deleted). */
const NO_AUTHOR: BackendAuthorT = { id: 0, handle: "", full_name: "", avatar: null };

/** An article of the new API, in the frontend's shape. */
export function toArticle(a: BackendArticleT): ArticleTypes & { slug: string; rating: number | null; ratings_count: number } {
    const author = a.author ?? NO_AUTHOR;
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
/** A photo found on Unsplash or Pixabay (GET /images?provider=unsplash|pixabay, admins only). */
export type BackendExternalImageT = {
    provider: "unsplash" | "pixabay";
    id: string;
    title: string;
    src: string;
    thumb: string;
    description: string;
    width: number;
    height: number;
    created_at: string | null;
    author: { name: string; url: string };
    page_url: string;
    tags: string[];
};

/**
 * An Unsplash or Pixabay photo for the gallery. It is not saved on the site, so it gets a negative id (unique on its
 * page, never equal to a site image's id): saving it from the edit form adds a new image. `external` carries the
 * credit the providers ask for and the id the server needs to fetch the photo.
 */
export function toExternalImage(image: BackendExternalImageT, index: number): ImageTypes {
    return {
        id: -(index + 1),
        title: image.title,
        cdn: image.src,
        source: image.page_url,
        description: image.description,
        category: "other",
        allowed_users: "all",
        in_gallery: false,
        tags: image.tags.map((title, i) => ({ id: -(i + 1), title })),
        timestamp: image.created_at ?? "",
        update: image.created_at ?? "",
        external: {
            provider: image.provider,
            id: image.id,
            author: image.author.name,
            author_url: image.author.url,
            page_url: image.page_url,
        },
    };
}

export function toGalleryImage(image: BackendGalleryImageT): ImageTypes {
    return {
        ...toImage(image, ""),
        description: image.description,
        source: image.source,
        category: image.category,
        // the old API's visibility: everybody, or admins only (not in the gallery)
        allowed_users: image.in_gallery ? "all" : "admin",
        in_gallery: image.in_gallery,
        tags: image.tags.map((tag) => ({ id: tag.id, title: tag.name })),
        timestamp: image.created_at,
        update: image.created_at,
    };
}
