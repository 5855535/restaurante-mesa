import { useState } from 'react';
import toast from 'react-hot-toast';
import { useFavorites } from '../hooks/useFavorites';
import { toastStyles } from '../utils/toastConfig';
import type { Product } from '../types';

interface Props {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart }: Props) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const [isFav, setIsFav] = useState(() => isFavorite(product.id));

  const handleToggleFavorite = () => {
    setIsFav(!isFav);
    toggleFavorite({
      productId: product.id,
      nombre: product.nombre,
      precio: product.precio,
      imagen: product.img,
      categoria: product.categoria
    });
    toast.success(
      isFav ? 'Removido de favoritos' : 'Guardado en favoritos',
      toastStyles.success
    );
  };

  return (
    <div className="card-monster rounded-2xl overflow-hidden shadow-lg">
      <div className="relative">
        <img
          src={product.img}
          loading="lazy"
          className="w-full h-48 object-cover"
          onError={(e) => (e.currentTarget.src = '/logo.jpg')}
          alt={`Imagen de ${product.nombre}`}
          aria-label={`Imagen del producto ${product.nombre}`}
        />
        <button
          onClick={handleToggleFavorite}
          className={`absolute top-2 right-2 p-2 rounded-lg transition-all ${
            isFav
              ? 'bg-yellow-500/90 text-white'
              : 'bg-black/50 text-yellow-500 hover:bg-black/70'
          }`}
          title={isFav ? 'Remover de favoritos' : 'Guardar en favoritos'}
        >
          <i className={`fas fa-star ${isFav ? 'fill-current' : ''}`}></i>
        </button>
      </div>
      <div className="p-5">
        <h3 className="font-black text-lg uppercase italic text-yellow-500 mb-1">
          {product.nombre}
        </h3>
        <p className="text-gray-400 text-xs mb-4 line-clamp-2">{product.desc}</p>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xl font-black text-white">
            ${product.precio.toLocaleString()}
          </span>
          <button
            onClick={() => {
              onAddToCart(product);
              toast.success(`${product.nombre} +1`, toastStyles.success);
            }}
            className="bg-white text-black hover:bg-yellow-500 active:scale-95 px-3 py-2 rounded-xl font-bold text-xs uppercase transition-all flex-1"
          >
            AGREGAR
          </button>
        </div>
      </div>
    </div>
  );
}
