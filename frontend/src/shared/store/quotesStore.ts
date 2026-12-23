import { create } from 'zustand';
import { QuotesInitialStateTypes, QuoteTypes, QuotesFiltersTypes } from '@/shared/types';

const defaultFilters: QuotesFiltersTypes = {
  order: 'newest',
  with_translations: true,
  page: 1,
  query: '',
  limit: 10,
  language: 'all',
  category: 'all',
};

interface QuotesStore extends QuotesInitialStateTypes {
  setQuotes: (payload: { quotesList: QuoteTypes[]; quotes_count: number }) => void;
  setQuotesFilters: (payload: { key: keyof QuotesFiltersTypes; value: string | number | boolean }) => void;
  resetQuotesFilters: () => void;
  setProfileQuote: (payload: { quote: QuoteTypes }) => void;
}

export const useQuotesStore = create<QuotesStore>((set) => ({
  quotesList: [],
  quotes_count: 0,
  profileQuote: null,
  filters: { ...defaultFilters },

  setQuotes({ quotesList, quotes_count }) {
    set({ quotesList, quotes_count });
  },

  setQuotesFilters({ key, value }) {
    set((state) => ({ filters: { ...state.filters, [key]: value } }));
  },

  resetQuotesFilters() {
    set({ filters: { ...defaultFilters } });
  },

  setProfileQuote({ quote }) {
    set({ profileQuote: quote });
  },
}));
