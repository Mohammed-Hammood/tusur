import { ImageTypes } from "./images"
import { ProfilePublicTypes } from "./user";

/** The reaction of the logged in user to a post or a comment (null: none). */
export type PostReactionT = "like" | "dislike" | null;

/** Who can see a post: everyone, the friends of the author, or only the author. */
export type PostVisibilityT = "public" | "friends" | "private";

export interface PostTypes {
    id: number,
    title?: string
    description: string
    images: ImageTypes[]
    user: {
        id:number;
        profile:ProfilePublicTypes;
    };
    timestamp: string;
    category: string;
    update: string;
    /** How many users liked / disliked it. */
    likes: number;
    dislikes: number;
    my_reaction: PostReactionT;
    visibility: PostVisibilityT;
    comments_count:number;
}

export interface PostCommentTypes {
    id: number,
    comment: string
    user: {
        id:number;
        profile:ProfilePublicTypes;
    };
    timestamp: string;
    update: string;
    likes: number;
    dislikes: number;
    my_reaction: PostReactionT;
}

/** Whose posts: everybody's (that the user can see), the user's friends', or the user's own. */
export type PostedByT = "all" | "friends" | "me";

export interface PostsFiltersTypes {
    order: "id" | "-id";
    page: number;
    query: string;
    limit: number;
    category: string;
    posted_by?: PostedByT;
}

export interface ProfilePostsFiltersTypes {
    order: "id" | "-id";
    page: number;
    query: string;
    limit: number;
    category: string;
    /** Only on the posts page (a profile shows one person's posts). */
    posted_by?: PostedByT;
}
