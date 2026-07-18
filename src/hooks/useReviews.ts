import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, query, where, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuthContext } from '../context/AuthContext';
import type { Review } from '../types';

export function useReviews(productId: string) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [userReview, setUserReview] = useState<Review | null>(null);

  const { user } = useAuthContext();

  // Cargar reseñas del producto
  useEffect(() => {
    const loadReviews = async () => {
      try {
        const q = query(
          collection(db, 'reviews'),
          where('productId', '==', productId),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate() || new Date()
        })) as Review[];

        setReviews(data);

        // Si el usuario tiene una reseña de este producto
        if (user) {
          const userRev = data.find(r => r.userId === user.uid);
          setUserReview(userRev || null);
        }
      } catch (error) {
        console.error('Error loading reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, [productId, user]);

  const submitReview = async (rating: number, comment: string) => {
    if (!user) throw new Error('No estás autenticado');

    try {
      // Optimistic update: actualizar estado local inmediatamente
      const optimisticReview: Review = {
        id: userReview?.id || Date.now().toString(),
        productId,
        userId: user.uid,
        userName: user.displayName || 'Anónimo',
        userPhoto: user.photoURL || '/logo.jpg',
        rating,
        comment,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      if (userReview) {
        // Actualizar reseña local
        setReviews(prev => prev.map(r => r.userId === user.uid ? optimisticReview : r));
        setUserReview(optimisticReview);
      } else {
        // Agregar reseña local
        setReviews(prev => [optimisticReview, ...prev]);
        setUserReview(optimisticReview);
      }

      // Hacer el cambio en Firestore
      if (userReview) {
        const docRef = doc(db, 'reviews', userReview.id);
        await updateDoc(docRef, {
          rating,
          comment,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'reviews'), {
          productId,
          userId: user.uid,
          userName: user.displayName || 'Anónimo',
          userPhoto: user.photoURL || '/logo.jpg',
          rating,
          comment,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      // Recargar reseñas en caso de error
      const q = query(
        collection(db, 'reviews'),
        where('productId', '==', productId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date()
      })) as Review[];
      setReviews(data);
      const userRev = data.find(r => r.userId === user.uid);
      setUserReview(userRev || null);
      throw error;
    }
  };

  const averageRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
      : 0;

  return {
    reviews,
    loading,
    userReview,
    averageRating,
    submitReview
  };
}
