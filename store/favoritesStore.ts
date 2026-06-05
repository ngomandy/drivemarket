import { create } from "zustand";

interface FavoritesState {
  favoriteIds: Set<string>;
  setFavorites: (ids: string[]) => void;
  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favoriteIds: new Set(),

  setFavorites: (ids) => set({ favoriteIds: new Set(ids) }),

  addFavorite: (id) =>
    set((state) => ({ favoriteIds: new Set([...state.favoriteIds, id]) })),

  removeFavorite: (id) =>
    set((state) => {
      const next = new Set(state.favoriteIds);
      next.delete(id);
      return { favoriteIds: next };
    }),

  isFavorite: (id) => get().favoriteIds.has(id),
}));
