import { useEffect } from 'react';

interface WhatsAppTransitionProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WhatsAppTransition({
  isOpen,
  onClose
}: WhatsAppTransitionProps) {
  useEffect(() => {
    if (isOpen) {
      // Auto-close después de 3 segundos
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center p-4 animate-fadeIn">
      <div className="text-center">
        {/* Checkmark animado */}
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-green-500/30 rounded-full blur-lg animate-pulse"></div>
            <div className="relative w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-6xl text-white animate-scaleIn">
              ✓
            </div>
          </div>
        </div>

        {/* Texto */}
        <h2 className="text-2xl font-black text-white mb-2">
          ¡ESCALANDO A WHATSAPP!
        </h2>
        <p className="text-gray-300 text-sm mb-4">
          Abriendo chat para terminar tu orden...
        </p>

        {/* Spinner */}
        <div className="flex justify-center gap-2">
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>
    </div>
  );
}
