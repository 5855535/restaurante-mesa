import { useState } from 'react';
import toast from 'react-hot-toast';
import { toastStyles } from '../utils/toastConfig';

interface LocationPermissionModalProps {
  onPermissionGranted: () => void;
}

export default function LocationPermissionModal({ onPermissionGranted }: LocationPermissionModalProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [skipped, setSkipped] = useState(false);

  const handleRequestLocation = async () => {
    setIsRequesting(true);
    try {
      if (!navigator.geolocation) {
        toast.error('Geolocalización no disponible', toastStyles.error);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('Location granted:', position.coords);
          setIsRequesting(false);
          toast.success('¡Ubicación compartida!', toastStyles.success);
          onPermissionGranted();
        },
        (error) => {
          setIsRequesting(false);
          console.error('Geolocation error:', error);
          toast.error('No pudimos acceder a tu ubicación', toastStyles.error);
        }
      );
    } catch (err) {
      setIsRequesting(false);
      console.error('Error:', err);
    }
  };

  if (skipped) {
    // User skipped, show reminder but allow access
    return (
      <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[200] flex items-center justify-center p-4">
        <div className="bg-zinc-900 rounded-3xl max-w-sm w-full p-8 border border-gray-800 shadow-2xl">
          <div className="text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-black text-white mb-2">Ubicación no confirmada</h2>
            <p className="text-gray-400 text-sm mb-6">
              Sin tu ubicación, no podremos entregar tu orden. Podrás compartirla en el formulario del pedido.
            </p>
            <button
              onClick={() => {
                onPermissionGranted();
              }}
              className="w-full py-3 rounded-2xl font-black bg-yellow-500 hover:bg-yellow-600 active:scale-95 text-black transition-all"
            >
              Continuar de todas formas
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[200] flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-3xl max-w-sm w-full p-8 border border-gray-800 shadow-2xl">
        {/* Icon */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">📍</div>
          <h2 className="text-2xl font-black text-white mb-2">
            ¿Dónde te encontramos?
          </h2>
          <p className="text-gray-400 text-sm">
            Necesitamos tu ubicación para poder entregarte tu orden en la dirección correcta
          </p>
        </div>

        {/* Benefits */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 mb-6 space-y-3">
          <div className="flex items-start gap-3">
            <span className="text-blue-400 font-bold">✓</span>
            <p className="text-gray-300 text-sm">Entrega más rápida y precisa</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-blue-400 font-bold">✓</span>
            <p className="text-gray-300 text-sm">Seguimiento en tiempo real</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-blue-400 font-bold">✓</span>
            <p className="text-gray-300 text-sm">No compartimos tu ubicación con terceros</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleRequestLocation}
            disabled={isRequesting}
            className={`w-full py-4 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 ${
              isRequesting
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600 active:scale-95 text-white shadow-lg'
            }`}
          >
            {isRequesting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Solicitando ubicación...
              </>
            ) : (
              <>
                <i className="fas fa-location-dot"></i>
                Compartir ubicación
              </>
            )}
          </button>

          <button
            onClick={() => setSkipped(true)}
            disabled={isRequesting}
            className="w-full py-3 rounded-2xl font-bold text-gray-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
          >
            Preguntar después
          </button>
        </div>

        {/* Privacy Notice */}
        <p className="text-xs text-gray-500 text-center mt-6">
          Al compartir tu ubicación, aceptas nuestros términos de privacidad
        </p>
      </div>
    </div>
  );
}
