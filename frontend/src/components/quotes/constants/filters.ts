import type { QuotesFiltersTypes } from "@/shared/types";

export const DefaultQuotesFilters: QuotesFiltersTypes = {
  order: "newest",
  with_translations: true,
  page: 1,
  query: "",
  limit: 10,
  language: "all",
  category: "all",
};
