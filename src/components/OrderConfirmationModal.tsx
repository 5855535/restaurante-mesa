import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface OrderConfirmationModalProps {
  isOpen: boolean;
  orderId: string;
  total: number;
  onClose: () => void;
  onViewHistory: () => void;
}

export default function OrderConfirmationModal({
  isOpen,
  orderId,
  total,
  onClose,
  onViewHistory
}: OrderConfirmationModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Auto-close después de 8 segundos
      const timer = setTimeout(onClose, 8000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  const copyOrderId = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    toast.success('✅ Número de orden copiado');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleViewHistory = () => {
    onViewHistory();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-3xl max-w-sm w-full p-8 shadow-2xl border-4 border-yellow-400">
        {/* Checkmark animado */}
        <div className="flex justify-center mb-6">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 bg-green-500/20 rounded-full animate-ping"></div>
            <div className="absolute inset-0 flex items-center justify-center bg-green-500 rounded-full text-white text-4xl">
              ✓
            </div>
          </div>
        </div>

        {/* Mensaje */}
        <h2 className="text-center text-2xl font-black text-black mb-2">
          ¡ORDEN CONFIRMADA!
        </h2>
        <p className="text-center text-sm text-black/80 mb-6">
          Tu pedido fue recibido con éxito
        </p>

        {/* Número de orden */}
        <div className="bg-black/20 rounded-2xl p-4 mb-6">
          <p className="text-xs text-black/70 text-center mb-2">NÚMERO DE ORDEN</p>
          <p className="text-2xl font-black text-black text-center mb-3 font-mono">
            #{orderId.slice(0, 8).toUpperCase()}
          </p>
          <button
            onClick={copyOrderId}
            className="w-full bg-white hover:bg-gray-100 text-black font-bold py-2 px-4 rounded-xl text-xs transition-all active:scale-95"
          >
            {copied ? '✓ COPIADO' : '📋 COPIAR NÚMERO'}
          </button>
        </div>

        {/* Total */}
        <div className="text-center mb-6">
          <p className="text-xs text-black/70 mb-1">TOTAL A PAGAR</p>
          <p className="text-3xl font-black text-black">
            ${total.toLocaleString()}
          </p>
        </div>

        {/* Mensaje */}
        <div className="bg-black/10 rounded-xl p-4 mb-6 text-center text-sm text-black font-bold">
          📱 Recibirás actualizaciones de tu pedido<br/>
          en tiempo real en tu teléfono
        </div>

        {/* Botones */}
        <div className="space-y-3">
          <button
            onClick={handleViewHistory}
            className="w-full bg-black hover:bg-gray-900 text-yellow-400 font-black py-3 px-4 rounded-xl transition-all active:scale-95"
          >
            👀 VER MI PEDIDO
          </button>
          <button
            onClick={onClose}
            className="w-full bg-white/30 hover:bg-white/50 text-black font-bold py-3 px-4 rounded-xl transition-all active:scale-95"
          >
            SEGUIR ORDENANDO
          </button>
        </div>

        {/* Contador de cierre automático */}
        <p className="text-center text-xs text-black/60 mt-4">
          Este modal se cerrará automáticamente
        </p>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
