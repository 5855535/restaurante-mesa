import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import type { Product, Bebida, CartItem, SalsaId } from '../types';
import { saveCartToStorage, loadCartFromStorage, clearCartFromStorage } from '../utils/cartPersistence';
import { toastStyles } from '../utils/toastConfig';

const salsasNombres: Record<SalsaId, string> = {
  rosada: "Salsa Rosada",
  roja: "Salsa Roja",
  mayonesa: "Mayonesa",
  picante: "Picante"
};

const PERSIST_DEBOUNCE_MS = 1000;

export default function useCart() {
  const [carrito, setCarrito] = useState<CartItem[]>([]);
  const [salsasSeleccionadas, setSalsasSeleccionadas] = useState<Record<SalsaId, number>>({
    rosada: 0, roja: 0, mayonesa: 0, picante: 0
  });
  const [bebidasSeleccionadas, setBebidasSeleccionadas] = useState<Record<string, number>>({});
  const persistTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cargar desde localStorage al montar
  useEffect(() => {
    const loaded = loadCartFromStorage();
    if (loaded) {
      setCarrito(loaded.carrito);
      setSalsasSeleccionadas(loaded.salsasSeleccionadas);
      setBebidasSeleccionadas(loaded.bebidasSeleccionadas);
    }
  }, []);

  // Guardar en localStorage con debounce
  useEffect(() => {
    if (persistTimeoutRef.current !== null) {
      clearTimeout(persistTimeoutRef.current);
    }

    persistTimeoutRef.current = setTimeout(() => {
      saveCartToStorage({
        carrito,
        salsasSeleccionadas,
        bebidasSeleccionadas
      });
    }, PERSIST_DEBOUNCE_MS);

    return () => {
      if (persistTimeoutRef.current !== null) {
        clearTimeout(persistTimeoutRef.current);
      }
    };
  }, [carrito, salsasSeleccionadas, bebidasSeleccionadas]);

  const agregarAlCarrito = (producto: Product) => {
    setCarrito(prev => {
      const existe = prev.findIndex(item => item.id === producto.id);
      if (existe !== -1) {
        return prev.map((item, i) =>
          i === existe ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });

    // Toast mejorado
    toast.success(`✅ ${producto.nombre} +1 al carrito`, {
      ...toastStyles.add,
      duration: 3000
    });
  };

  const cambiarCantidad = (index: number, delta: number) => {
    setCarrito(prev =>
      prev
        .map((item, i) => (i === index ? { ...item, cantidad: item.cantidad + delta } : item))
        .filter(item => item.cantidad > 0)
    );
  };

  const cambiarSalsa = (tipo: SalsaId, delta: number) => {
    setSalsasSeleccionadas(prev => {
      const nueva = prev[tipo] + delta;
      if (nueva < 0 || nueva > 3) return prev;
      return { ...prev, [tipo]: nueva };
    });
  };

  const cambiarBebida = (id: string, delta: number) => {
    setBebidasSeleccionadas(prev => {
      const nueva = (prev[id] || 0) + delta;
      if (nueva < 0) return prev;
      if (nueva > 5) {
        toast.error("Solo puedes pedir máximo 5 de cada bebida");
        return prev;
      }
      return { ...prev, [id]: nueva };
    });
  };

  const calcularTotal = (bebidasData: Bebida[]) => {
    let total = carrito.reduce((sum, item) => sum + (item.precio || 0) * item.cantidad, 0);

    bebidasData.forEach(bebida => {
      total += (bebida.precio || 0) * (bebidasSeleccionadas[bebida.id] || 0);
    });

    const totalSalsas = Object.values(salsasSeleccionadas).reduce((a, b) => a + b, 0);
    total += Math.floor(totalSalsas / 2) * 1000;

    return total;
  };

  const vaciarCarrito = () => {
    setCarrito([]);
    setSalsasSeleccionadas({ rosada: 0, roja: 0, mayonesa: 0, picante: 0 });
    setBebidasSeleccionadas({});
    clearCartFromStorage();
  };

  return {
    carrito,
    salsasSeleccionadas,
    bebidasSeleccionadas,
    agregarAlCarrito,
    cambiarCantidad,
    cambiarSalsa,
    cambiarBebida,
    calcularTotal,
    vaciarCarrito,
    salsasNombres
  };
}
