import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthContext } from '../context/AuthContext';
import { toastStyles } from '../utils/toastConfig';

export default function LoginModal() {
  const { loginWithGoogle, loading, error } = useAuthContext();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      await loginWithGoogle();
      toast.success('¡Sesión iniciada!', toastStyles.success);
    } catch (err) {
      toast.error('Error al iniciar sesión', toastStyles.error);
      console.error('Login error:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[200] flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-3xl max-w-sm w-full p-8 border border-gray-800 shadow-2xl">
        {/* Logo/Icon */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">👹</div>
          <h1 className="text-3xl font-black italic text-white">
            MONSTER<span className="text-red-600">BURGER</span>
          </h1>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-white mb-2">
            ¡Bienvenido!
          </h2>
          <p className="text-gray-400 text-sm">
            Inicia sesión para comenzar a ordenar tus hamburguesas favoritas
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-6">
            <p className="text-red-500 text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={loading || isLoggingIn}
          className={`w-full py-4 rounded-2xl font-black text-lg transition-all mb-6 flex items-center justify-center gap-3 ${
            loading || isLoggingIn
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-white hover:bg-gray-100 active:scale-95 text-black shadow-lg'
          }`}
        >
          {isLoggingIn ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-black border-t-transparent"></div>
              Iniciando sesión...
            </>
          ) : (
            <>
              <i className="fab fa-google text-lg"></i>
              Inicia con Google
            </>
          )}
        </button>

        {/* Info Message */}
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4">
          <p className="text-yellow-600 text-xs font-bold mb-2">📍 PERMISO DE UBICACIÓN</p>
          <p className="text-gray-300 text-sm">
            Después de iniciar sesión, te pediremos acceso a tu ubicación para poder entregar tu orden correctamente.
          </p>
        </div>
      </div>
    </div>
  );
}
