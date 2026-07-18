import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import type { Order } from '../../hooks/useOrderHistory';

// Usuarios de prueba a excluir del panel
const TEST_USER_IDS = ['TS9vdHKcNkc0'];

export default function AdminEstadisticas() {
  const [pedidos, setPedidos] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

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

      setPedidos(data);
      setLoading(false);
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 animate-pulse">Cargando estadísticas...</p>
      </div>
    );
  }

  // Estadísticas generales
  const totalPedidos = pedidos.length;
  const ingresoTotal = pedidos.reduce((sum, p) => sum + p.breakdown.total, 0);
  const ticketPromedio = totalPedidos > 0 ? Math.round(ingresoTotal / totalPedidos) : 0;
  const pedidosHoy = pedidos.filter(p => {
    const hoy = new Date();
    return p.createdAt.toDateString() === hoy.toDateString();
  }).length;

  // Productos más vendidos
  const productosVentas = new Map<string, { nombre: string; cantidad: number; ingresos: number }>();
  pedidos.forEach(pedido => {
    pedido.items.forEach(item => {
      const key = item.id;
      if (productosVentas.has(key)) {
        const actual = productosVentas.get(key)!;
        productosVentas.set(key, {
          nombre: item.nombre,
          cantidad: actual.cantidad + item.cantidad,
          ingresos: actual.ingresos + (item.precio * item.cantidad)
        });
      } else {
        productosVentas.set(key, {
          nombre: item.nombre,
          cantidad: item.cantidad,
          ingresos: item.precio * item.cantidad
        });
      }
    });
  });

  const productosTop = Array.from(productosVentas.values())
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 10);

  // Ingresos por día (últimos 7 días)
  const ingresosPorDia = new Map<string, number>();
  const hoy = new Date();
  for (let i = 6; i >= 0; i--) {
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() - i);
    const fechaStr = fecha.toLocaleDateString('es-CO');
    ingresosPorDia.set(fechaStr, 0);
  }

  pedidos.forEach(pedido => {
    const fechaStr = pedido.createdAt.toLocaleDateString('es-CO');
    if (ingresosPorDia.has(fechaStr)) {
      ingresosPorDia.set(fechaStr, (ingresosPorDia.get(fechaStr) || 0) + pedido.breakdown.total);
    }
  });

  // Estado de pedidos
  const porEstado = {
    pendiente: pedidos.filter(p => p.estado === 'pendiente').length,
    completada: pedidos.filter(p => p.estado === 'completada').length,
    cancelada: pedidos.filter(p => p.estado === 'cancelada').length
  };

  return (
    <div className="space-y-6">
      {/* KPIs Principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm mb-2">Total Pedidos</p>
          <p className="text-4xl font-black text-yellow-500">{totalPedidos}</p>
          <p className="text-xs text-gray-500 mt-2">{pedidosHoy} hoy</p>
        </div>

        <div className="p-6 bg-green-500/10 border border-green-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm mb-2">Ingresos Totales</p>
          <p className="text-4xl font-black text-green-500">${(ingresoTotal / 1000).toFixed(0)}k</p>
          <p className="text-xs text-gray-500 mt-2">Todos los tiempos</p>
        </div>

        <div className="p-6 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm mb-2">Ticket Promedio</p>
          <p className="text-4xl font-black text-blue-500">${ticketPromedio.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-2">Valor medio por orden</p>
        </div>

        <div className="p-6 bg-purple-500/10 border border-purple-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm mb-2">Tasa Completada</p>
          <p className="text-4xl font-black text-purple-500">
            {totalPedidos > 0 ? Math.round((porEstado.completada / totalPedidos) * 100) : 0}%
          </p>
          <p className="text-xs text-gray-500 mt-2">{porEstado.completada}/{totalPedidos} órdenes</p>
        </div>
      </div>

      {/* Ingresos últimos 7 días */}
      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
        <h3 className="text-xl font-black mb-6">Ingresos Últimos 7 Días</h3>
        <div className="space-y-3">
          {Array.from(ingresosPorDia.entries()).map(([fecha, ingresos]) => {
            const maxIngreso = Math.max(...Array.from(ingresosPorDia.values()));
            const porcentaje = maxIngreso > 0 ? (ingresos / maxIngreso) * 100 : 0;
            return (
              <div key={fecha}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-bold">{fecha}</p>
                  <p className="text-sm text-yellow-500 font-bold">${ingresos.toLocaleString()}</p>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-500 to-yellow-600 transition-all"
                    style={{ width: `${porcentaje}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Productos más vendidos */}
      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
        <h3 className="text-xl font-black mb-6">Top 10 Productos</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-yellow-500/10 border-b border-white/10">
                <th className="px-4 py-3 text-left text-sm font-bold">Producto</th>
                <th className="px-4 py-3 text-center text-sm font-bold">Unidades</th>
                <th className="px-4 py-3 text-right text-sm font-bold">Ingresos</th>
              </tr>
            </thead>
            <tbody>
              {productosTop.map((prod, idx) => (
                <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-sm font-bold">{prod.nombre}</td>
                  <td className="px-4 py-3 text-center text-sm">
                    <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold">
                      {prod.cantidad}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-green-500 font-bold">
                    ${prod.ingresos.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Estado de pedidos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm mb-2">Pendientes</p>
          <p className="text-4xl font-black text-yellow-500">{porEstado.pendiente}</p>
          <p className="text-xs text-gray-500 mt-2">{totalPedidos > 0 ? Math.round((porEstado.pendiente / totalPedidos) * 100) : 0}% del total</p>
        </div>

        <div className="p-6 bg-green-500/10 border border-green-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm mb-2">Completadas</p>
          <p className="text-4xl font-black text-green-500">{porEstado.completada}</p>
          <p className="text-xs text-gray-500 mt-2">{totalPedidos > 0 ? Math.round((porEstado.completada / totalPedidos) * 100) : 0}% del total</p>
        </div>

        <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl">
          <p className="text-gray-400 text-sm mb-2">Canceladas</p>
          <p className="text-4xl font-black text-red-500">{porEstado.cancelada}</p>
          <p className="text-xs text-gray-500 mt-2">{totalPedidos > 0 ? Math.round((porEstado.cancelada / totalPedidos) * 100) : 0}% del total</p>
        </div>
      </div>
    </div>
  );
}
