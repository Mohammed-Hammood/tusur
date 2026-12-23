import { create } from 'zustand';
import { ProfilePublicTypes, FriendsFiltersTypes } from '@/shared/types';

const defaultFilters: FriendsFiltersTypes = {
  page: 1,
  limit: 10,
  order: '-id',
  query: '',
};

interface FriendsStore {
  friends: ProfilePublicTypes[];
  friends_count: number;
  filters: FriendsFiltersTypes;
  setFriends: (payload: { friends: ProfilePublicTypes[]; friends_count: number }) => void;
  setFriendsFilters: (payload: { key: keyof FriendsFiltersTypes; value: string | number | boolean }) => void;
  resetFriendsFilters: () => void;
  clearFriends: () => void;
}

export const useFriendsStore = create<FriendsStore>((set) => ({
  friends: [],
  friends_count: 0,
  filters: { ...defaultFilters },

  setFriends({ friends, friends_count }) {
    set({ friends, friends_count });
  },

  setFriendsFilters({ key, value }) {
    set((state) => ({ filters: { ...state.filters, [key]: value } }));
  },

  resetFriendsFilters() {
    set({ filters: { ...defaultFilters } });
  },

  clearFriends() {
    set({ friends: [], friends_count: 0 });
  },
}));
