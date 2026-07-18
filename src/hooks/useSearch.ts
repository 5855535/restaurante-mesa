import { useState, useEffect, useRef } from 'react';
import type { Product } from '../types';

const DEBOUNCE_MS = 300;
const MIN_SEARCH_LENGTH = 2;

export function useSearch(items: Product[], searchTerm: string) {
  const [results, setResults] = useState<Product[]>(items);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      if (!searchTerm || searchTerm.length < MIN_SEARCH_LENGTH) {
        setResults(items);
        return;
      }

      const term = searchTerm.toLowerCase();
      const filtered = items.filter(item =>
        item.nombre.toLowerCase().includes(term) ||
        item.desc.toLowerCase().includes(term) ||
        item.categoria.toLowerCase().includes(term)
      );

      setResults(filtered);
    }, DEBOUNCE_MS);

    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [searchTerm, items]);

  return results;
}
