import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useCartContext } from '../context/CartContext';
import { useIsAdmin } from '../hooks/useIsAdmin';
import useConfigVisual from '../hooks/useConfigVisual';
import AuthButton from './AuthButton';

interface NavbarProps {
  onCartClick: () => void;
  onHistoryClick?: () => void;
  onAdminClick?: () => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function Navbar({ onCartClick, onHistoryClick, onAdminClick }: NavbarProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const { carrito } = useCartContext();
  const isAdmin = useIsAdmin();
  const logoUrl = useConfigVisual();

  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      toast.success('¡Monster Burger ya está instalada en tu pantalla de inicio! 🎉');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        toast.success('¡Gracias! Monster Burger se está instalando 🎉');
      }
      setDeferredPrompt(null);
    } else {
      toast('📱 Para instalar: Toca ⋮ → "Instalar app"', {
        icon: '📱',
        style: {
          background: '#1f2937',
          color: '#fff',
          borderLeft: '4px solid #f59e0b'
        }
      });
    }
  };

  return (
    <nav className="bg-black/95 shadow-xl sticky top-0 z-50 border-b border-yellow-500/20 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 sm:py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={logoUrl}
            alt="Logo"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-yellow-500 object-cover flex-shrink-0"
          />
          <h1 className="text-sm sm:text-2xl font-black italic tracking-tighter truncate">
            MONSTER<span className="text-red-600">BURGER</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <AuthButton />

          {isAdmin && onAdminClick && (
            <button
              onClick={onAdminClick}
              className="text-gray-300 hover:text-red-500 p-2 rounded-xl transition-colors flex-shrink-0"
              title="Panel de admin"
            >
              <i className="fas fa-cog text-base sm:text-lg"></i>
            </button>
          )}

          {onHistoryClick && (
            <button
              onClick={onHistoryClick}
              className="text-gray-300 hover:text-yellow-500 p-2 rounded-xl transition-colors flex-shrink-0"
              title="Historial de órdenes"
            >
              <i className="fas fa-history text-base sm:text-lg"></i>
            </button>
          )}

          <button
            onClick={triggerInstall}
            className="flex items-center gap-1 sm:gap-2 bg-yellow-500 hover:bg-yellow-400 text-black px-2 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm active:scale-95 transition-all shadow-lg flex-shrink-0"
          >
            <i className="fas fa-download text-xs sm:text-base"></i>
            <span className="hidden sm:inline">Instalar</span>
          </button>

          <button
            onClick={onCartClick}
            className="flex items-center gap-1 sm:gap-2 bg-white text-black px-2 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-base transition-all relative flex-shrink-0"
          >
            <i className="fas fa-shopping-basket text-base sm:text-lg"></i>
            <span className="hidden sm:inline">MI ORDEN</span>
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] sm:text-[10px] w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border border-black font-bold">
              {totalItems}
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
