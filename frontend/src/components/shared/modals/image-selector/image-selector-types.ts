import type { ImageTypes } from "@/shared/types";

/**
 * What the visitor chooses: one image (`setImage`) or several (`multiple`, `setImages`, up to `maxImages`).
 * The two shapes exclude each other, so a caller never passes a dummy `setImage` next to `setImages`.
 */
export type ImageSelectorSelectionT =
    | {
          multiple?: false;
          /** The image in use now; it starts selected. */
          image?: ImageTypes | null;
          /** Receives the chosen image. */
          setImage: (image: ImageTypes) => void;
      }
    | {
          multiple: true;
          /** The images in use now; they start selected. */
          images: ImageTypes[];
          /** Receives all the chosen images. */
          setImages: (images: ImageTypes[]) => void;
          /** How many images can be chosen. Default: 1. */
          maxImages?: number;
      };

