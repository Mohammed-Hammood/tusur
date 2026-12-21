interface TagsTypes {
    id:number;
    title:string;
}

export type ImageAllowedUsersTypes = "all" | "admin" | "anonymous" | "authenticated";

export interface ImageTypes {
    id: number;
    title: string;
    source: string;
    update: string;
    cdn: string;
    allowed_users: ImageAllowedUsersTypes;
    timestamp: string;
    category: string;
    description?:string;
    tags: TagsTypes[];
    /** New API: shown in the Images app (admins also see the other images). */
    in_gallery?: boolean;
    /** New API: the user who added the image (null: added by the site). Owners can edit and delete it. */
    owner_id?: number | null;
}

export interface ImagesFiltersTypes {
    page: number;
    query: string;
    limit: number;
    category: string;
    order: "newest" | "oldest";
}
