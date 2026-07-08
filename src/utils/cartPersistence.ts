import type { CartItem, SalsaId } from '../types';

const STORAGE_KEY = 'monster_burger_cart';
const STORAGE_VERSION = 1;

export interface SerializedCart {
  version: number;
  carrito: CartItem[];
  salsasSeleccionadas: Record<SalsaId, number>;
  bebidasSeleccionadas: Record<string, number>;
  timestamp: number;
}

export function saveCartToStorage(data: Omit<SerializedCart, 'version' | 'timestamp'>) {
  const serialized: SerializedCart = {
    version: STORAGE_VERSION,
    timestamp: Date.now(),
    ...data
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
}

export function loadCartFromStorage(): SerializedCart | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored) as SerializedCart;

    // Invalidate if version changed
    if (parsed.version !== STORAGE_VERSION) {
      clearCartFromStorage();
      return null;
    }

    return parsed;
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
    return null;
  }
}

export function clearCartFromStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing cart from localStorage:', error);
  }
}
