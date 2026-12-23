import type { ImagesFiltersTypes } from "@/shared/types";

export const DefaultImagesFilters: ImagesFiltersTypes = {
  page: 1,
  category: "all",
  query: "",
  limit: 50,
  order: "newest",
  provider: "site",
};

/** Unsplash and Pixabay pages have at most 30 photos (Unsplash's maximum). */
export const EXTERNAL_LIMITS = [10, 20, 30];
export const EXTERNAL_DEFAULT_LIMIT = 30;
