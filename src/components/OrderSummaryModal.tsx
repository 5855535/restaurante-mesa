import type { CartItem } from '../types';
import type { OrderBreakdown } from '../utils/orderCalculations';

interface Props {
  isOpen: boolean;
  breakdown: OrderBreakdown;
  carrito: CartItem[];
  onConfirm: () => void;
  onEdit: () => void;
  onCancel: () => void;
}

export default function OrderSummaryModal({
  isOpen,
  breakdown,
  carrito,
  onConfirm,
  onEdit,
  onCancel
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-[110] flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-3xl max-w-sm w-full max-h-[90vh] overflow-y-auto border border-gray-800">

        {/* Header */}
        <div className="bg-yellow-500 text-black p-6 sticky top-0">
          <h2 className="text-2xl font-black">RESUMEN DE ORDEN</h2>
        </div>

        {/* Items */}
        <div className="p-6 space-y-3 border-b border-gray-800">
          {carrito.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span>{item.cantidad}x {item.nombre}</span>
              <span className="font-bold">${(item.precio * item.cantidad).toLocaleString()}</span>
            </div>
          ))}
        </div>

        {/* Breakdown */}
        <div className="p-6 space-y-2 border-b border-gray-800">
          <div className="flex justify-between text-sm text-gray-400">
            <span>Subtotal productos</span>
            <span>${breakdown.subtotalProductos.toLocaleString()}</span>
          </div>
          {breakdown.subtotalBebidas > 0 && (
            <div className="flex justify-between text-sm text-gray-400">
              <span>Bebidas</span>
              <span>${breakdown.subtotalBebidas.toLocaleString()}</span>
            </div>
          )}
          {breakdown.cargoSalsas > 0 && (
            <div className="flex justify-between text-sm text-gray-400">
              <span>Cargo por salsas</span>
              <span>${breakdown.cargoSalsas.toLocaleString()}</span>
            </div>
          )}
          <div className="border-t border-gray-700 pt-2 flex justify-between font-bold">
            <span>Subtotal</span>
            <span>${breakdown.subtotal.toLocaleString()}</span>
          </div>
        </div>

        {/* Total */}
        <div className="p-6 bg-yellow-500/10 border-b border-gray-800">
          <div className="flex justify-between items-center">
            <span className="text-lg font-black">TOTAL</span>
            <span className="text-3xl font-black text-yellow-500">
              ${breakdown.total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Acciones */}
        <div className="p-6 space-y-3">
          <button
            onClick={onConfirm}
            className="w-full bg-green-500 hover:bg-green-600 text-black py-4 rounded-xl font-black flex items-center justify-center gap-2 transition-all"
          >
            <i className="fab fa-whatsapp"></i>
            CONFIRMAR Y ENVIAR
          </button>

          <button
            onClick={onEdit}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
          >
            <i className="fas fa-edit"></i>
            EDITAR ORDEN
          </button>

          <button
            onClick={onCancel}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl font-bold transition-all"
          >
            CANCELAR
          </button>
        </div>
      </div>
    </div>
  );
}
