import { create } from 'zustand';
import { ImagesFiltersTypes, ImageTypes } from '@/shared/types';

interface ImagesStore {
  images: ImageTypes[];
  images_count: number;
  filters: ImagesFiltersTypes;
  setImages: (payload: { images: ImageTypes[]; images_count: number }) => void;
  resetImagesFilters: () => void;
  setImagesFilters: (payload: { key: keyof ImagesFiltersTypes; value: string | number | boolean }) => void;
}

const defaultFilters: ImagesFiltersTypes = {
  page: 1,
  category: 'all',
  query: '',
  limit: 50,
  order: 'newest',
  provider: 'site',
};

export const useImagesStore = create<ImagesStore>((set) => ({
  images: [],
  images_count: 0,
  filters: { ...defaultFilters },

  setImages({ images, images_count }) {
    set({ images, images_count });
  },

  resetImagesFilters() {
    set({ filters: { ...defaultFilters } });
  },

  setImagesFilters({ key, value }) {
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    }));
  },
}));
