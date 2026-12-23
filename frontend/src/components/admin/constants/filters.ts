import type { VisitorsFiltersTypes } from "@/shared/types";

export const DefaultVisitorsFilters: VisitorsFiltersTypes = {
  order: "-id",
  query: "",
  limit: 10,
  page: 1,
  category: "all",
  country: "",
  device: "",
};
