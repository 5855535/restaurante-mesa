import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Order } from '../hooks/useOrderHistory';
import { useFavorites } from '../hooks/useFavorites';
import { toastStyles } from '../utils/toastConfig';

interface Props {
  order: Order;
  onCancelOrder?: (orderId: string) => Promise<void>;
  onReorder?: (order: Order) => void;
}

export default function OrderHistoryCard({ order, onCancelOrder, onReorder }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const { toggleFavorite, isFavorite } = useFavorites();
  const [isFav, setIsFav] = useState(() =>
    order.items.some(item => isFavorite(item.id))
  );

  const statusColor = {
    pendiente: 'bg-yellow-500/20 border-yellow-500',
    completada: 'bg-green-500/20 border-green-500',
    cancelada: 'bg-red-500/20 border-red-500'
  };

  const statusIcon = {
    pendiente: 'fas fa-hourglass-half',
    completada: 'fas fa-check-circle',
    cancelada: 'fas fa-times-circle'
  };

  const handleCancel = async () => {
    if (!onCancelOrder) return;
    setCanceling(true);
    try {
      await onCancelOrder(order.id);
    } finally {
      setCanceling(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setExpanded(!expanded);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`border rounded-2xl p-6 space-y-4 cursor-pointer transition-all
        ${statusColor[order.estado]} focus:outline-none focus:ring-2 focus:ring-yellow-500`}
      onClick={() => setExpanded(!expanded)}
      onKeyDown={handleKeyDown}
      aria-expanded={expanded}
      aria-label={`Orden #${order.id.slice(0, 8).toUpperCase()}, Estado: ${order.estado}, Total: $${order.breakdown.total.toLocaleString()}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400">
            {order.createdAt.toLocaleDateString('es-CO')} • {order.createdAt.toLocaleTimeString('es-CO')}
          </p>
          <p className="text-sm font-bold mt-1">
            Orden #{order.id.slice(0, 8).toUpperCase()}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-2xl font-black text-yellow-500">
            ${order.breakdown.total.toLocaleString()}
          </p>
          <div className="flex items-center justify-end gap-2 mt-2 text-xs font-bold">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsFav(!isFav);
                order.items.forEach(item => {
                  toggleFavorite({
                    productId: item.id,
                    nombre: item.nombre,
                    precio: item.precio,
                    imagen: item.img,
                    categoria: item.categoria
                  });
                });
                toast.success(
                  isFav ? 'Removido de favoritos' : 'Guardado en favoritos',
                  toastStyles.success
                );
              }}
              className={`p-2 rounded-lg transition-all ${
                isFav
                  ? 'text-yellow-500 bg-yellow-500/20 hover:bg-yellow-500/30'
                  : 'text-gray-400 bg-gray-400/10 hover:bg-gray-400/20'
              }`}
              title={isFav ? 'Remover de favoritos' : 'Guardar en favoritos'}
            >
              <i className={`fas fa-star ${isFav ? 'fill-current' : ''}`}></i>
            </button>
            <div className="flex items-center gap-1">
              <i className={statusIcon[order.estado]}></i>
              {order.estado.charAt(0).toUpperCase() + order.estado.slice(1)}
            </div>
          </div>
        </div>
      </div>

      {/* Expandible */}
      {expanded && (
        <div className="border-t border-white/10 pt-4 space-y-3">
          {/* Items */}
          <div>
            <p className="text-xs font-bold text-gray-400 mb-2">PRODUCTOS:</p>
            {order.items.map((item, idx) => (
              <p key={idx} className="text-sm">
                {item.cantidad}x {item.nombre}
              </p>
            ))}
          </div>

          {/* Desglose */}
          <div className="bg-white/5 p-3 rounded-lg space-y-1 text-xs">
            <div className="flex justify-between text-gray-400">
              <span>Subtotal</span>
              <span>${order.breakdown.subtotal.toLocaleString()}</span>
            </div>
            {order.breakdown.cargoSalsas > 0 && (
              <div className="flex justify-between text-gray-400">
                <span>Cargo salsas</span>
                <span>${order.breakdown.cargoSalsas.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Ubicación */}
          <p className="text-sm text-gray-300 line-clamp-2">
            <i className="fas fa-map-marker-alt text-yellow-500 mr-2"></i>
            {order.ubicacion}
          </p>

          {/* Acciones */}
          <div className="flex gap-2 pt-3 border-t border-white/10">
            {onReorder && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder(order);
                }}
                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black py-2 rounded-xl text-xs font-bold transition-all"
              >
                <i className="fas fa-redo mr-1"></i>
                REORDENAR
              </button>
            )}
            {order.estado === 'pendiente' && onCancelOrder && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCancel();
                }}
                disabled={canceling}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 text-white disabled:text-gray-500 py-2 rounded-xl text-xs font-bold transition-all"
              >
                <i className="fas fa-ban mr-1"></i>
                {canceling ? 'Cancelando...' : 'CANCELAR'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
