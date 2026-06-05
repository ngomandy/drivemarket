import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { VehicleSearchFilters, VehicleSortOption } from "@/types";

interface SearchState {
  filters: VehicleSearchFilters;
  recentSearches: string[];
  setFilters: (filters: Partial<VehicleSearchFilters>) => void;
  resetFilters: () => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

const DEFAULT_FILTERS: VehicleSearchFilters = {
  listing_type: "all",
  sort: "newest",
  page: 1,
  per_page: 24,
};

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      filters: DEFAULT_FILTERS,
      recentSearches: [],

      setFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters, page: 1 },
        })),

      resetFilters: () =>
        set({ filters: DEFAULT_FILTERS }),

      addRecentSearch: (query) =>
        set((state) => ({
          recentSearches: [
            query,
            ...state.recentSearches.filter((s) => s !== query),
          ].slice(0, 8),
        })),

      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: "drivemarket-search",
      partialize: (state) => ({ recentSearches: state.recentSearches }),
    }
  )
);
