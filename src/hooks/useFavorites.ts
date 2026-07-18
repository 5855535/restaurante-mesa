import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';

export interface FavoriteItem {
  productId: string;
  nombre: string;
  precio: number;
  imagen: string;
  categoria: string;
  addedAt: number;
}

export function useFavorites() {
  const { user } = useAuthContext();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const storageKey = `favorites_${user?.uid || 'anonymous'}`;

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }

    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch (err) {
        console.error('Error loading favorites:', err);
        setFavorites([]);
      }
    }
  }, [user, storageKey]);

  const addFavorite = (item: Omit<FavoriteItem, 'addedAt'>) => {
    setFavorites(prev => {
      const exists = prev.find(f => f.productId === item.productId);
      if (exists) return prev;

      const updated = [...prev, { ...item, addedAt: Date.now() }];
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
  };

  const removeFavorite = (productId: string) => {
    setFavorites(prev => {
      const updated = prev.filter(f => f.productId !== productId);
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
  };

  const toggleFavorite = (item: Omit<FavoriteItem, 'addedAt'>) => {
    const isFavorite = favorites.some(f => f.productId === item.productId);
    if (isFavorite) {
      removeFavorite(item.productId);
    } else {
      addFavorite(item);
    }
  };

  const isFavorite = (productId: string) => {
    return favorites.some(f => f.productId === productId);
  };

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite
  };
}
