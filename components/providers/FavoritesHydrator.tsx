"use client";

import { useEffect } from "react";
import { useFavoritesStore } from "@/store/favoritesStore";
import { useAuthStore } from "@/store/authStore";

export function FavoritesHydrator() {
  const { setFavorites } = useFavoritesStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;
    fetch("/api/favorites")
      .then((r) => r.json())
      .then((ids: string[]) => {
        if (Array.isArray(ids)) setFavorites(ids);
      })
      .catch(() => {});
  }, [user, setFavorites]);

  return null;
}
