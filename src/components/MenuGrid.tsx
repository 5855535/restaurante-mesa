import toast from 'react-hot-toast';
import { useCartContext } from '../context/CartContext';
import { useSearch } from '../hooks/useSearch';
import { useProducts } from '../hooks/useFirestoreQueries';
import { MenuGridSkeleton, ErrorRetry } from './LoadingSkeletons';
import ProductCard from './ProductCard';

interface MenuGridProps {
  categoria: string;
  searchTerm?: string;
}

export default function MenuGrid({ categoria, searchTerm = '' }: MenuGridProps) {
  const { agregarAlCarrito } = useCartContext();
  const { data: productos = [], isLoading, isError, refetch } = useProducts();
  const productosPorCategoria = productos.filter(p => p.categoria === categoria);
  const productosFiltrados = useSearch(productosPorCategoria, searchTerm);

  if (isLoading) {
    return <MenuGridSkeleton />;
  }

  if (isError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <ErrorRetry
          message="Error cargando productos"
          onRetry={() => {
            refetch();
            toast.success('Reintentando...');
          }}
        />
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
