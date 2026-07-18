import toast from 'react-hot-toast';
import { useAuthContext } from '../context/AuthContext';
import { toastStyles } from '../utils/toastConfig';

export default function AuthButton() {
  const { user, loading, loginWithGoogle, logout } = useAuthContext();

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
      toast.success('¡Bienvenido!', toastStyles.success);
    } catch (err) {
      toast.error('Error al iniciar sesión', toastStyles.error);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Sesión cerrada', toastStyles.success);
  };

  if (loading) {
    return <div className="w-10 h-10 rounded-full bg-gray-700 animate-pulse" />;
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <img
          src={user.photoURL || '/logo.jpg'}
          alt={user.displayName || 'Usuario'}
          className="w-8 h-8 rounded-full border-2 border-yellow-500 object-cover"
          onError={(e) => (e.currentTarget.src = '/logo.jpg')}
        />
        <button
          onClick={handleLogout}
          className="text-xs font-bold bg-red-600 hover:bg-red-700 px-3 py-1 rounded-xl transition-colors"
        >
          Salir
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleLogin}
      className="text-xs font-bold bg-yellow-500 text-black hover:bg-yellow-600 px-4 py-2 rounded-xl flex items-center gap-2 transition-colors"
    >
      <i className="fab fa-google"></i>
      Ingresar
    </button>
  );
}
