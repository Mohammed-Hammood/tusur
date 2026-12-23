import type { ImageTypes } from "@/shared/types";

/** The book cover as an image, for the image viewer. */
type ImageObjectProps = {
  cdn: string;
  title?: string;
  category?: string;
  allowed_users?: "all" | "admin" | "anonymous";
  source?: string;
  timestamp?: string;
  update?: string;
  id?: number;
  description?: string;
};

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
