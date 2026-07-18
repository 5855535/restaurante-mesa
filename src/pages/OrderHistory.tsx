import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthContext } from '../context/AuthContext';
import { useOrderHistory } from '../hooks/useOrderHistory';
import { useCartContext } from '../context/CartContext';
import { useFavorites } from '../hooks/useFavorites';
import { generateOrderSummary } from '../utils/shareUtils';
import { toastStyles } from '../utils/toastConfig';

interface Props {
  onClose: () => void;
}

const TELEFONO_WHATSAPP = '573203707804';

export default function OrderHistory({ onClose }: Props) {
  const { isAuthenticated } = useAuthContext();
  const { orders, loading } = useOrderHistory();
  const { favorites } = useFavorites();
  const { agregarAlCarrito, vaciarCarrito } = useCartContext();
  const [tab, setTab] = useState<'ordenes' | 'favoritos'>('ordenes');

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white pt-20 pb-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-black mb-4 text-yellow-500">Inicia sesión</h1>
          <p className="text-gray-400 mb-8">Para ver tu historial de órdenes</p>
          <button
            onClick={onClose}
            className="bg-yellow-500 text-black px-6 py-3 rounded-xl font-bold"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  const handleReorderAndWhatsApp = (order: any) => {
    try {
      // Agregar items al carrito
      order.items.forEach((item: any) => agregarAlCarrito(item));

      const summary = generateOrderSummary({
        items: order.items,
        salsas: order.salsas || {},
        bebidas: [],
        total: order.breakdown.total,
        ubicacion: order.ubicacion,
        salsasNombres: {
          'rosada': 'Salsa Rosada',
          'roja': 'Salsa Roja',
          'mayonesa': 'Mayonesa',
          'picante': 'Picante'
        }
      });

      const encodedMsg = encodeURIComponent(summary);
      const url = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodedMsg}`;
      window.open(url, '_blank');

      setTimeout(() => {
        vaciarCarrito();
        onClose();
        toast.success('¡Orden reenviada!', toastStyles.success);
      }, 500);
    } catch (error) {
      console.error('Error al reordenar:', error);
      toast.error('Error al enviar la orden', toastStyles.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-yellow-500">
            <i className="fas fa-history mr-2 sm:mr-3"></i>
            MIS ÓRDENES
          </h1>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2"
          >
            <i className="fas fa-times text-2xl"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-white/10">
          <button
            onClick={() => setTab('ordenes')}
            className={`px-4 sm:px-6 py-3 font-bold transition-all border-b-2 ${
              tab === 'ordenes'
                ? 'border-yellow-500 text-yellow-500'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <i className="fas fa-receipt mr-2"></i>
            Órdenes ({orders.length})
          </button>
          <button
            onClick={() => setTab('favoritos')}
            className={`px-4 sm:px-6 py-3 font-bold transition-all border-b-2 ${
              tab === 'favoritos'
                ? 'border-yellow-500 text-yellow-500'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <i className="fas fa-star mr-2"></i>
            Favoritos ({favorites.length})
          </button>
        </div>

        {/* Contenido */}
        {tab === 'ordenes' ? (
          // Órdenes
          <>
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500 animate-pulse">Cargando órdenes...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Aún no tienes órdenes</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div
                    key={order.id}
                    className="border border-yellow-500/30 rounded-2xl p-4 sm:p-6 bg-yellow-500/5 hover:bg-yellow-500/10 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-400">
                          {order.createdAt.toLocaleDateString('es-CO')} • {order.createdAt.toLocaleTimeString('es-CO')}
                        </p>
                        <p className="text-sm font-bold mt-1">
                          Orden #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-yellow-500">
                          ${order.breakdown.total.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-3 mb-3">
                      <p className="text-xs text-gray-400 mb-2">PRODUCTOS:</p>
                      <div className="space-y-1">
                        {order.items.map((item: any, idx: number) => (
                          <p key={idx} className="text-sm">
                            {item.cantidad}x {item.nombre}
                          </p>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleReorderAndWhatsApp(order)}
                      className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-bold transition-all active:scale-95"
                    >
                      <i className="fab fa-whatsapp mr-2"></i>
                      REORDENAR POR WHATSAPP
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          // Favoritos
          <>
            {favorites.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No tienes productos favoritos</p>
                <button
                  onClick={() => setTab('ordenes')}
                  className="text-yellow-500 hover:text-yellow-400 font-bold"
                >
                  Ver órdenes
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {favorites.map(fav => (
                  <div
                    key={fav.productId}
                    className="border border-yellow-500/30 rounded-2xl p-4 bg-yellow-500/5"
                  >
                    <div className="flex gap-3 mb-3">
                      <img
                        src={fav.imagen}
                        alt={fav.nombre}
                        className="w-16 h-16 object-cover rounded-lg"
                        onError={(e) => (e.currentTarget.src = '/logo.jpg')}
                      />
                      <div className="flex-1">
                        <p className="font-bold text-sm line-clamp-2">{fav.nombre}</p>
                        <p className="text-yellow-500 font-bold">${fav.precio.toLocaleString()}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        agregarAlCarrito({
                          id: fav.productId,
                          nombre: fav.nombre,
                          precio: fav.precio,
                          img: fav.imagen,
                          categoria: fav.categoria,
                          desc: ''
                        } as any);
                        toast.success('Agregado al carrito', toastStyles.success);
                      }}
                      className="w-full bg-yellow-500 hover:bg-yellow-600 text-black py-2 rounded-xl text-sm font-bold transition-all"
                    >
                      <i className="fas fa-shopping-basket mr-1"></i>
                      AGREGAR
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
