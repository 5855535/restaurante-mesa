import type { Product } from '../types';

interface Props {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart }: Props) {
  return (
    <div className="card-monster rounded-2xl overflow-hidden shadow-lg">
      <img
        src={product.img}
        className="w-full h-48 object-cover"
        onError={(e) => (e.currentTarget.src = '/logo.jpg')}
        alt={product.nombre}
      />
      <div className="p-5">
        <h3 className="font-black text-lg uppercase italic text-yellow-500 mb-1">
          {product.nombre}
        </h3>
        <p className="text-gray-400 text-xs mb-4 line-clamp-2">{product.desc}</p>

        <div className="flex items-center justify-between">
          <span className="text-xl font-black text-white">
            ${product.precio.toLocaleString()}
          </span>
          <button
            onClick={() => onAddToCart(product)}
            className="bg-white text-black hover:bg-yellow-500 active:scale-95 px-4 py-2 rounded-xl font-bold text-xs uppercase transition-all"
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
