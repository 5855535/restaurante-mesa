import { useEffect, useState } from 'react';
import { useCartContext } from '../context/CartContext';
import useConfigVisual from '../hooks/useConfigVisual';

interface NavbarProps {
  onCartClick: () => void;
}

export default function Navbar({ onCartClick }: NavbarProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const { carrito } = useCartContext();
  const logoUrl = useConfigVisual();

  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      alert('¡Monster Burger ya está instalada en tu pantalla de inicio! 🎉');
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
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        alert('¡Gracias! Monster Burger se está instalando 🎉');
      }
      setDeferredPrompt(null);
    } else {
      alert("📱 Para instalar la app:\n\n1. Toca los ⋮ (tres puntos) en la esquina superior derecha\n2. Selecciona 'Agregar a pantalla de inicio' o 'Instalar app'");
    }
  };

  return (
    <nav className="bg-black/95 shadow-xl sticky top-0 z-50 border-b border-yellow-500/20 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src={logoUrl}
            alt="Logo"
            className="w-10 h-10 rounded-full border border-yellow-500 object-cover"
          />
          <h1 className="text-lg sm:text-2xl font-black italic tracking-tighter">
            MONSTER<span className="text-red-600">BURGER</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={triggerInstall}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black px-5 py-3 rounded-2xl font-bold text-sm active:scale-95 transition-all shadow-lg"
          >
            <i className="fas fa-download"></i>
            <span className="hidden sm:inline">Instalar App</span>
          </button>

          <button
            onClick={onCartClick}
            className="flex items-center gap-2 bg-white text-black px-4 py-3 rounded-2xl font-bold transition-all relative"
          >
            <i className="fas fa-shopping-basket text-lg"></i>
            <span className="hidden xs:inline text-sm">MI ORDEN</span>
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-black font-bold">
              {totalItems}
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
