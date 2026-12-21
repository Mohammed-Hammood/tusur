import type { TrackersFiltersTypes, TasksFiltersT } from "@/shared/types";

export const DefaultTrackersFilters: TrackersFiltersTypes = {
  order: "-update",
  status: "All",
  type: "all",
  page: 1,
  limit: 15,
  query: "",
};

export const DefaultTasksFilters: TasksFiltersT = {
  order: "-id",
  page: 1,
  query: "",
  limit: 5,
  status: "All",
  archived: false,
};
