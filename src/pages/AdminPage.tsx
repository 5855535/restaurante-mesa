import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import AdminProductos from '../components/admin/AdminProductos';
import AdminPedidos from '../components/admin/AdminPedidos';
import AdminEstadisticas from '../components/admin/AdminEstadisticas';

interface Props {
  onClose: () => void;
}

// Emails de admin autorizados
const ADMIN_EMAILS = [
  'wilsonjpabon@gmail.com',
  // Agrega más emails de admin aquí
];

export default function AdminPage({ onClose }: Props) {
  const { user, logout } = useAuthContext();
  const [activeTab, setActiveTab] = useState<'productos' | 'pedidos' | 'estadisticas'>('productos');

  // Verificar si el usuario es admin
  const isAdmin = user && ADMIN_EMAILS.includes(user.email || '');

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white pt-20 pb-12 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Debes iniciar sesión como admin</p>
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

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white pt-20 pb-12 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 font-bold mb-4">❌ No tienes acceso de admin</p>
          <p className="text-gray-400 mb-4">Tu email: {user.email}</p>
          <button
            onClick={async () => {
              await logout();
              onClose();
            }}
            className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black text-yellow-500 mb-1">
              🔧 PANEL DE ADMIN
            </h1>
            <p className="text-gray-400">Bienvenido, {user.email}</p>
          </div>
          <button
            onClick={async () => {
              await logout();
              onClose();
            }}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-bold transition-all"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-white/10">
          <button
            onClick={() => setActiveTab('productos')}
            className={`px-6 py-3 font-bold transition-all border-b-2 ${
              activeTab === 'productos'
                ? 'border-yellow-500 text-yellow-500'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <i className="fas fa-box mr-2"></i>
            Productos ({24})
          </button>
          <button
            onClick={() => setActiveTab('pedidos')}
            className={`px-6 py-3 font-bold transition-all border-b-2 ${
              activeTab === 'pedidos'
                ? 'border-yellow-500 text-yellow-500'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <i className="fas fa-receipt mr-2"></i>
            Pedidos
          </button>
          <button
            onClick={() => setActiveTab('estadisticas')}
            className={`px-6 py-3 font-bold transition-all border-b-2 ${
              activeTab === 'estadisticas'
                ? 'border-yellow-500 text-yellow-500'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <i className="fas fa-chart-bar mr-2"></i>
            Estadísticas
          </button>
        </div>

        {/* Contenido */}
        {activeTab === 'productos' && <AdminProductos />}
        {activeTab === 'pedidos' && <AdminPedidos />}
        {activeTab === 'estadisticas' && <AdminEstadisticas />}
      </div>
    </div>
  );
}
