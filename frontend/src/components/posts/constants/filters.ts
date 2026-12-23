import type { PostsFiltersTypes } from "@/shared/types";

export const DefaultPostsFilters: PostsFiltersTypes = {
  order: "-id",
  page: 1,
  query: "",
  limit: 10,
  category: "all",
  posted_by: "all",
};
