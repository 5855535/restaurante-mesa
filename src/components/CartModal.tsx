import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import type { SalsaId, Bebida } from '../types';
import { useCartContext } from '../context/CartContext';
import { useAuthContext } from '../context/AuthContext';
import useUbicacion from '../hooks/useUbicacion';
import { useOrderHistory } from '../hooks/useOrderHistory';
import { useBebidas } from '../hooks/useFirestoreQueries';
import { BebidasSkeleton } from './LoadingSkeletons';
import WhatsAppTransition from './WhatsAppTransition';
import { generateOrderSummary, copyToClipboard, shareViaWhatsApp } from '../utils/shareUtils';
import { toastStyles } from '../utils/toastConfig';
import { calculateOrderBreakdown } from '../utils/orderCalculations';
import OrderSummaryModal from './OrderSummaryModal';

const TELEFONO_WHATSAPP = '573203707804';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartModal({ isOpen, onClose }: CartModalProps) {
  const [salsasAbiertas, setSalsasAbiertas] = useState(false);
  const [bebidasAbiertas, setBebidasAbiertas] = useState(false);
  const [mostrarResumen, setMostrarResumen] = useState(false);
  const [mostrarTransicion, setMostrarTransicion] = useState(false);

  const {
    carrito,
    salsasSeleccionadas,
    bebidasSeleccionadas,
    cambiarCantidad,
    cambiarSalsa,
    cambiarBebida,
    calcularTotal,
    salsasNombres,
    vaciarCarrito
  } = useCartContext();

  const ubicacion = useUbicacion();
  const { data: bebidasData = [] as Bebida[], isLoading: bebidasLoading, isError: bebidasError, refetch: refetchBebidas } = useBebidas();

  // Bloquear el scroll del fondo mientras el modal está abierto
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'auto';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  const enviarOrdenWhatsApp = () => {
    if (carrito.length === 0) return;
    setMostrarResumen(true);
  };


  const { user } = useAuthContext();
  const { saveOrder } = useOrderHistory();

  const confirmarOrden = async () => {
    const totalSalsas = Object.values(salsasSeleccionadas).reduce((a, b) => a + b, 0);

    // Mostrar transición inmediatamente
    setMostrarResumen(false);
    setMostrarTransicion(true);

    // Guardar orden en Firestore en background (no bloquea)
    if (user) {
      const orderData = {
        items: carrito,
        salsas: salsasSeleccionadas,
        bebidas: bebidasSeleccionadas,
        breakdown: calculateOrderBreakdown(
          carrito,
          totalSalsas,
          bebidasData
            .filter(b => bebidasSeleccionadas[b.id] > 0)
            .map(b => ({ precio: b.precio, cantidad: bebidasSeleccionadas[b.id] }))
        ),
        ubicacion,
        estado: 'pendiente' as const
      };
      saveOrder(orderData).catch(error => {
        console.error('Error guardando orden:', error);
        toast.error('Error al guardar orden', toastStyles.error);
      });
    }

    // Enviar a WhatsApp después de 500ms
    setTimeout(() => {
      const summary = generateOrderSummary({
        items: carrito,
        salsas: salsasSeleccionadas,
        bebidas: bebidasData
          .filter(b => bebidasSeleccionadas[b.id] > 0)
          .map(b => ({
            nombre: b.nombre,
            cantidad: bebidasSeleccionadas[b.id],
            precio: b.precio
          })),
        total: calcularTotal(bebidasData),
        ubicacion,
        salsasNombres
      });
      shareViaWhatsApp(TELEFONO_WHATSAPP, summary);
    }, 500);

    // Cerrar todo después de 3 segundos
    setTimeout(() => {
      setMostrarTransicion(false);
      vaciarCarrito();
      onClose();
    }, 3000);
  };

  const totalSalsas = Object.values(salsasSeleccionadas).reduce((a, b) => a + b, 0);
  const breakdown = calculateOrderBreakdown(
    carrito,
    totalSalsas,
    bebidasData
      .filter(b => bebidasSeleccionadas[b.id] > 0)
      .map(b => ({ precio: b.precio, cantidad: bebidasSeleccionadas[b.id] }))
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center">
      <div className="bg-zinc-900 w-full sm:max-w-lg h-[90vh] sm:h-auto sm:rounded-3xl overflow-hidden flex flex-col border-t sm:border border-gray-800 shadow-2xl">

        {/* Header */}
        <div className="bg-red-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <i className="fas fa-ghost text-xl"></i>
            <h3 className="text-xl font-black italic uppercase">Tu Lista de Caza</h3>
          </div>
          <button onClick={onClose} className="text-3xl p-2 hover:bg-red-700 rounded-xl">&times;</button>
        </div>

        {/* Items del carrito */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {carrito.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-500">Carrito vacío</p>
            </div>
          ) : (
            carrito.map((item, index) => (
              <div key={item.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/5">
                <img
                  src={item.img}
                  alt={item.nombre}
                  className="w-16 h-16 object-cover rounded-xl"
                  onError={(e) => (e.currentTarget.src = '/logo.jpg')}
                />
                <div className="flex-1">
                  <h4 className="font-bold text-sm uppercase">{item.nombre}</h4>
                  <p className="text-yellow-500 font-bold">${item.precio.toLocaleString()}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <button onClick={() => cambiarCantidad(index, -1)} className="text-red-500 text-xl">
                      <i className="fas fa-minus-circle"></i>
                    </button>
                    <span className="font-bold">{item.cantidad}</span>
                    <button onClick={() => cambiarCantidad(index, 1)} className="text-green-500 text-xl">
                      <i className="fas fa-plus-circle"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Salsas */}
        <div className="border-t border-gray-700 bg-black/60">
          <button
            onClick={() => setSalsasAbiertas(!salsasAbiertas)}
            className="w-full px-6 py-5 flex items-center justify-between hover:bg-zinc-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <i className="fas fa-drumstick-bite text-yellow-500"></i>
              <span className="font-bold text-lg">Salsas</span>
            </div>
            <i className={`fas fa-chevron-down text-xl transition-transform ${salsasAbiertas ? 'rotate-180' : ''}`}></i>
          </button>

          {salsasAbiertas && (
            <div className="px-6 pb-6">
              <p className="text-gray-400 text-sm mb-4">Máximo 3 de cada salsa</p>
              <div className="space-y-4">
                {(Object.keys(salsasNombres) as SalsaId[]).map(key => (
                  <div key={key} className="flex items-center justify-between bg-zinc-800 p-4 rounded-2xl">
                    <span className="font-medium">{salsasNombres[key]}</span>
                    <div className="flex items-center gap-4">
                      <button onClick={() => cambiarSalsa(key, -1)} className="w-8 h-8 bg-zinc-700 hover:bg-red-600 rounded-xl flex items-center justify-center text-xl font-bold">-</button>
                      <span className="font-bold text-xl w-8 text-center">{salsasSeleccionadas[key]}</span>
                      <button onClick={() => cambiarSalsa(key, 1)} className="w-8 h-8 bg-zinc-700 hover:bg-green-600 rounded-xl flex items-center justify-center text-xl font-bold">+</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bebidas */}
        <div className="border-t border-gray-700 bg-black/60">
          <button
            onClick={() => setBebidasAbiertas(!bebidasAbiertas)}
            className="w-full px-6 py-5 flex items-center justify-between hover:bg-zinc-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <i className="fas fa-glass-water text-yellow-500"></i>
              <span className="font-bold text-lg">Bebidas</span>
            </div>
            <i className={`fas fa-chevron-down text-xl transition-transform ${bebidasAbiertas ? 'rotate-180' : ''}`}></i>
          </button>

          {bebidasAbiertas && (
            <div className="px-6 pb-6">
              <p className="text-gray-400 text-sm mb-4">Elige tus bebidas</p>
              {bebidasLoading ? (
                <BebidasSkeleton />
              ) : bebidasError ? (
                <div className="text-center py-4">
                  <p className="text-red-500 font-bold mb-2">Error cargando bebidas</p>
                  <button
                    onClick={() => {
                      refetchBebidas();
                      toast.success('Reintentando...');
                    }}
                    className="px-3 py-2 bg-yellow-500 text-black text-sm font-bold rounded-lg hover:bg-yellow-600"
                  >
                    Reintentar
                  </button>
                </div>
              ) : (
                <div className="space-y-4 max-h-[260px] overflow-y-auto pr-2 scrollbar-monster">
                  {bebidasData.length > 0 ? (
                    bebidasData.map(bebida => (
                      <div key={bebida.id} className="flex items-center justify-between bg-zinc-800 p-4 rounded-2xl">
                        <span className="font-medium">{bebida.nombre}</span>
                        <div className="flex items-center gap-4">
                          <button onClick={() => cambiarBebida(bebida.id, -1)} className="w-8 h-8 bg-zinc-700 hover:bg-red-600 rounded-xl flex items-center justify-center text-xl font-bold">-</button>
                          <span className="font-bold text-xl w-8 text-center">{bebidasSeleccionadas[bebida.id] || 0}</span>
                          <button onClick={() => cambiarBebida(bebida.id, 1)} className="w-8 h-8 bg-zinc-700 hover:bg-green-600 rounded-xl flex items-center justify-center text-xl font-bold">+</button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No hay bebidas disponibles</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Total y botones */}
        <div className="p-6 border-t border-gray-800 bg-black/60 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-bold uppercase text-xs tracking-widest">Total</span>
            <span className="font-black text-3xl text-yellow-500">
              ${calcularTotal(bebidasData).toLocaleString()}
            </span>
          </div>

          {/* Botón Copiar Resumen */}
          <button
            onClick={async () => {
              const summary = generateOrderSummary({
                items: carrito,
                salsas: salsasSeleccionadas,
                bebidas: bebidasData.filter(b => bebidasSeleccionadas[b.id] > 0).map(b => ({
                  nombre: b.nombre,
                  cantidad: bebidasSeleccionadas[b.id],
                  precio: b.precio
                })),
                total: calcularTotal(bebidasData),
                ubicacion,
                salsasNombres
              });

              const copied = await copyToClipboard(summary);
              if (copied) {
                toast.success('¡Resumen copiado!', toastStyles.success);
              } else {
                toast.error('Error al copiar', toastStyles.error);
              }
            }}
            className="w-full bg-blue-500 hover:bg-blue-600 active:scale-95 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <i className="fas fa-copy text-lg"></i>
            COPIAR RESUMEN
          </button>

          {/* Botón Pedir por WhatsApp */}
          <button
            onClick={enviarOrdenWhatsApp}
            className="w-full bg-green-500 hover:bg-green-600 active:scale-95 text-black py-4 rounded-2xl text-lg font-black flex items-center justify-center gap-3 shadow-lg transition-all"
          >
            <i className="fab fa-whatsapp text-2xl"></i>
            PEDIR POR WHATSAPP
          </button>
        </div>
      </div>

      {/* Modal de Resumen */}
      <OrderSummaryModal
        isOpen={mostrarResumen}
        breakdown={breakdown}
        carrito={carrito}
        onConfirm={confirmarOrden}
        onEdit={() => setMostrarResumen(false)}
        onCancel={() => setMostrarResumen(false)}
      />

      {/* Animación de Transición a WhatsApp */}
      <WhatsAppTransition
        isOpen={mostrarTransicion}
        onClose={() => setMostrarTransicion(false)}
      />
    </div>
  );
}
