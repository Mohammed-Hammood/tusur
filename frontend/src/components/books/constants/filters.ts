import type { BooksFiltersTypes } from "@/shared/types";
import { Libraries } from "@/shared/types";

export const DefaultBooksFilters: BooksFiltersTypes = {
  limit: 10,
  page: 1,
  query: "",
  library: Libraries.google,
  language: "all",
  sort: "relevance",
};
