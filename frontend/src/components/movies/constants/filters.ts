import type { MoviesFiltersTypes } from "@/shared/types";

export const DefaultMoviesFilters: MoviesFiltersTypes = {
  limit: 10,
  page: 1,
  genre: "all",
  query_term: "",
  quality: "all",
  rating: 0,
  order_by: "desc",
  sort_by: "date_uploaded",
};
