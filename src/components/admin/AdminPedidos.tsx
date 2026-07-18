import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import type { Order } from '../../hooks/useOrderHistory';

// Usuarios de prueba a excluir del panel
const TEST_USER_IDS = ['TS9vdHKcNkc0'];

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadPedidos();
  }, []);

  const loadPedidos = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'orders'));
      let data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        completedAt: doc.data().completedAt?.toDate()
      })) as Order[];

      // Filtrar usuarios de prueba
      data = data.filter(order => !TEST_USER_IDS.includes(order.userId));

      data.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      setPedidos(data);
      setLoading(false);
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      setLoading(false);
    }
  };

  const exportarCSV = () => {
    const csv = [
      ['ID', 'Usuario', 'Fecha', 'Hora', 'Total', 'Ubicación'],
      ...pedidos.map(p => [
        p.id.slice(0, 8),
        p.userId.slice(0, 8),
        p.createdAt.toLocaleDateString('es-CO'),
        p.createdAt.toLocaleTimeString('es-CO'),
        `$${p.breakdown.total.toLocaleString()}`,
        p.ubicacion
      ])
    ].map(row => row.join(',')).join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `pedidos_${new Date().toISOString().split('T')[0]}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 animate-pulse">Cargando pedidos...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Botón Exportar */}
      <div className="mb-6">
        <button
          onClick={exportarCSV}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2"
        >
          <i className="fas fa-download"></i>
          Exportar a CSV
        </button>
      </div>

      {/* Tabla de Pedidos */}
      <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-yellow-500/10 border-b border-white/10">
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Orden</th>
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold text-xs">Usuario</th>
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Fecha</th>
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Hora</th>
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Total</th>
                <th className="px-4 sm:px-6 py-4 text-center text-sm font-bold">Ver</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map(pedido => (
                <tr key={pedido.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 sm:px-6 py-4 font-bold text-sm">#{pedido.id.slice(0, 8).toUpperCase()}</td>
                  <td className="px-4 sm:px-6 py-4 text-xs text-gray-400 font-mono max-w-[120px] truncate" title={pedido.userId}>{pedido.userId?.slice(0, 12) || 'N/A'}</td>
                  <td className="px-4 sm:px-6 py-4 text-sm">{pedido.createdAt.toLocaleDateString('es-CO')}</td>
                  <td className="px-4 sm:px-6 py-4 text-xs text-gray-400">{pedido.createdAt.toLocaleTimeString('es-CO')}</td>
                  <td className="px-4 sm:px-6 py-4 text-yellow-500 font-bold">${pedido.breakdown.total.toLocaleString()}</td>
                  <td className="px-4 sm:px-6 py-4 text-center">
                    <button
                      onClick={() => setExpandedId(expandedId === pedido.id ? null : pedido.id)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-xs font-bold"
                    >
                      {expandedId === pedido.id ? '▼' : '▶'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detalles expandibles */}
      {expandedId && (
        <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-2xl">
          {pedidos.map(pedido => (
            pedido.id === expandedId && (
              <div key={pedido.id}>
                <h3 className="font-bold text-lg mb-4">Orden #{pedido.id.slice(0, 8).toUpperCase()}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Usuario ID</p>
                    <p className="font-mono text-sm break-all">{pedido.userId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Ubicación</p>
                    <p className="text-sm">{pedido.ubicacion}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-400 mb-2">Productos:</p>
                  <div className="space-y-1">
                    {pedido.items.map((item, idx) => (
                      <p key={idx} className="text-sm text-gray-300">
                        {item.cantidad}x {item.nombre} - ${(item.precio * item.cantidad).toLocaleString()}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-sm font-bold">Total: <span className="text-yellow-500">${pedido.breakdown.total.toLocaleString()}</span></p>
                </div>
              </div>
            )
          ))}
        </div>
      )}

      {/* Estadísticas rápidas */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm">Total Pedidos</p>
          <p className="text-3xl font-black text-yellow-500">{pedidos.length}</p>
        </div>
        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm">Ingresos Totales</p>
          <p className="text-3xl font-black text-green-500">
            ${pedidos.reduce((sum, p) => sum + p.breakdown.total, 0).toLocaleString()}
          </p>
        </div>
        <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm">Ticket Promedio</p>
          <p className="text-3xl font-black text-blue-500">
            ${Math.round(pedidos.reduce((sum, p) => sum + p.breakdown.total, 0) / (pedidos.length || 1)).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
