import { useQuery } from '@tanstack/react-query';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { Product, Bebida } from '../types';
import toast from 'react-hot-toast';

export function useProducts() {
  return useQuery({
    queryKey: ['productos'],
    queryFn: async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'productos'));
        return querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
      } catch (err) {
        toast.error('Error cargando productos. Intenta de nuevo.');
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}

export function useBebidas() {
  return useQuery<Bebida[]>({
    queryKey: ['bebidas'],
    queryFn: async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'bebidas'));
        return querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Bebida[];
      } catch (err) {
        toast.error('Error cargando bebidas.');
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}

export function useConfigVisual() {
  return useQuery({
    queryKey: ['configuracion-visual'],
    queryFn: async () => {
      try {
        const configDoc = await getDoc(doc(db, 'configuracion', 'apariencia'));
        if (configDoc.exists()) {
          return configDoc.data();
        }
        return null;
      } catch (err) {
        console.error('Error cargando configuración:', err);
        throw err;
      }
    },
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}

export function useReviews(productId: string) {
  return useQuery({
    queryKey: ['reviews', productId],
    queryFn: async () => {
      try {
        const reviewsRef = collection(db, `productos/${productId}/reviews`);
        const querySnapshot = await getDocs(reviewsRef);
        return querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      } catch (err) {
        console.error(`Error cargando reseñas para ${productId}:`, err);
        return [];
      }
    },
    staleTime: 3 * 60 * 1000,
    enabled: !!productId,
  });
}
