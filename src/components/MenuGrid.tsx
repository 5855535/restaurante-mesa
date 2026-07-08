import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import type { Product } from '../types';
import { useCartContext } from '../context/CartContext';
import ProductCard from './ProductCard';

interface MenuGridProps {
  categoria: string;
}

export default function MenuGrid({ categoria }: MenuGridProps) {
  const [productos, setProductos] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { agregarAlCarrito } = useCartContext();

  useEffect(() => {
    const cargarProductos = async () => {
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, 'productos'));
        const productosData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setProductos(productosData);
      } catch (err) {
        console.error("Error cargando productos:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    cargarProductos();
  }, []);

  const productosFiltrados = productos.filter(p => p.categoria === categoria);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <p className="text-center py-10 text-yellow-500 animate-pulse font-black italic">
          CAZANDO COMIDA EN LA NUBE...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <p className="text-center py-10 text-red-600 font-bold">ERROR DE CONEXIÓN.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {productosFiltrados.length > 0 ? (
          productosFiltrados.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={agregarAlCarrito}
            />
          ))
        ) : (
          <p className="col-span-full text-center py-10 text-gray-500 italic">
            No hay productos en esta categoría aún...
          </p>
        )}
      </div>
    </div>
  );
}
