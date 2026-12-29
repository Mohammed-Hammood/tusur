import { ImageTypes } from "@/shared/types";

export const AppsImages = {
  stars: "/images/stars.png",
  /** NASA "Land, Ocean, Ice" world map (public domain), the texture of the home page globe. */
  earth: "/images/earth.jpg",
  /** Progress Tracker (the trackers). */
  progressTracker: "/images/progress-tracker-app.svg",
  images: "/images/images-app.svg",
  articles: "/images/articles-app.svg",
};

interface ImageObjectProps {
  cdn: string;
  title?: string;
  category?: string;
  allowed_users?: "all" | "admin" | "anonymous";
  source?: string;
  timestamp?: string;
  update?: string;
  id?: number;
  description?: string;
}
export const ImageObject = ({
  title = "",
  cdn,
  source = "",
  description = "",
  timestamp = "",
  update = "",
  category = "other",
  allowed_users = "all",
}: ImageObjectProps): ImageTypes => {
  return {
    id: 0,
    title: title,
    cdn: cdn,
    source: source,
    description: description,
    timestamp: timestamp,
    update: update,
    category: category,
    allowed_users: allowed_users,
    tags: [],
  };
};
