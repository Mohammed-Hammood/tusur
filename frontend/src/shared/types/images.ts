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
    /**
     * A photo found on Unsplash or Pixabay (admins' search): not saved on the site until an admin saves it (the edit
     * form), shown with its photographer's credit.
     */
    external?: ExternalImageTypes;
}

export type ExternalProviderTypes = "unsplash" | "pixabay";

export interface ExternalImageTypes {
    provider: ExternalProviderTypes;
    /** The provider's id of the photo (the server fetches the photo again by it when it is saved). */
    id: string;
    author: string;
    author_url: string;
    page_url: string;
}

/** Where the gallery searches: the site's own images, or Unsplash or Pixabay (admins only). */
export type ImagesProviderTypes = "site" | ExternalProviderTypes;

export interface ImagesFiltersTypes {
    page: number;
    query: string;
    limit: number;
    category: string;
    order: "newest" | "oldest";
    provider: ImagesProviderTypes;
}
