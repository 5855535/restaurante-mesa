import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuthContext } from '../context/AuthContext';
import type { CartItem, SalsaId } from '../types';

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  salsas: Record<SalsaId, number>;
  bebidas: Record<string, number>;
  breakdown: {
    subtotalProductos: number;
    subtotalBebidas: number;
    cargoSalsas: number;
    subtotal: number;
    total: number;
  };
  ubicacion: string;
  estado: 'pendiente' | 'completada' | 'cancelada';
  createdAt: Date;
  completedAt?: Date;
  notes?: string;
}

export function useOrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pendiente' | 'completada' | 'cancelada'>('all');

  const { user } = useAuthContext();

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const loadOrders = async () => {
      try {
        // Cargar todas las órdenes del usuario (sin filtro para evitar índices compuestos)
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid)
        );

        const snapshot = await getDocs(q);
        let data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
          completedAt: doc.data().completedAt?.toDate()
        })) as Order[];

        // Ordenar por createdAt en el cliente
        data.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

        // Filtrar en el cliente si es necesario
        if (filter !== 'all') {
          data = data.filter(order => order.estado === filter);
        }

        setOrders(data);
      } catch (error) {
        console.error('Error loading orders:', error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [user, filter]);

  const saveOrder = async (orderData: Omit<Order, 'id' | 'createdAt' | 'userId'>) => {
    if (!user) throw new Error('No autenticado');

    try {
      const docRef = await addDoc(collection(db, 'orders'), {
        ...orderData,
        userId: user.uid,
        createdAt: serverTimestamp(),
        estado: 'pendiente'
      });

      return docRef.id;
    } catch (error) {
      console.error('Error saving order:', error);
      throw error;
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        estado: 'cancelada'
      });

      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, estado: 'cancelada' } : o))
      );
    } catch (error) {
      console.error('Error canceling order:', error);
      throw error;
    }
  };

  return {
    orders,
    loading,
    filter,
    setFilter,
    saveOrder,
    cancelOrder
  };
}
