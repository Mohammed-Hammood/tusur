import type { ArticlesFiltersTypes } from "@/shared/types";

export const DefaultArticlesFilters: ArticlesFiltersTypes = {
  order: "newest",
  query: "",
  limit: 10,
  page: 1,
  category: "all",
  language: "all",
};
