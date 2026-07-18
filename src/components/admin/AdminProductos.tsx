import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { toastStyles } from '../../utils/toastConfig';
import type { Product } from '../../types';

export default function AdminProductos() {
  const [productos, setProductos] = useState<(Product & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>(null);

  useEffect(() => {
    loadProductos();
  }, []);

  const loadProductos = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'productos'));
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as (Product & { id: string })[];
      setProductos(data.sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setLoading(false);
    } catch (error) {
      console.error('Error cargando productos:', error);
      toast.error('Error al cargar productos', toastStyles.error);
      setLoading(false);
    }
  };

  const handleEdit = (producto: Product & { id: string }) => {
    setEditingId(producto.id);
    setEditData({ ...producto });
  };

  const handleSave = async () => {
    if (!editingId || !editData) return;

    try {
      await updateDoc(doc(db, 'productos', editingId), {
        nombre: editData.nombre,
        precio: editData.precio,
        desc: editData.desc,
        img: editData.img
      });

      setProductos(prev =>
        prev.map(p => (p.id === editingId ? { ...p, ...editData } : p))
      );
      setEditingId(null);
      setEditData(null);
      toast.success('Producto actualizado ✅', toastStyles.success);
    } catch (error) {
      console.error('Error actualizando producto:', error);
      toast.error('Error al actualizar producto', toastStyles.error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 animate-pulse">Cargando productos...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-yellow-500/10 border-b border-white/10">
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Foto</th>
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Producto</th>
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Precio</th>
                <th className="px-4 sm:px-6 py-4 text-left text-sm font-bold">Descripción</th>
                <th className="px-4 sm:px-6 py-4 text-center text-sm font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map(producto => (
                <tr key={producto.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  {editingId === producto.id ? (
                    <>
                      <td className="px-4 sm:px-6 py-4">
                        <img
                          src={editData.img}
                          alt={editData.nombre}
                          className="w-12 h-12 object-cover rounded-lg"
                          onError={(e) => (e.currentTarget.src = '/logo.jpg')}
                        />
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <input
                          type="text"
                          value={editData.nombre}
                          onChange={(e) => setEditData({ ...editData, nombre: e.target.value })}
                          className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm w-full"
                        />
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <input
                          type="number"
                          value={editData.precio}
                          onChange={(e) => setEditData({ ...editData, precio: parseFloat(e.target.value) })}
                          className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm w-full"
                        />
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <textarea
                          value={editData.desc}
                          onChange={(e) => setEditData({ ...editData, desc: e.target.value })}
                          className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm w-full resize-none"
                          rows={2}
                        />
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={handleSave}
                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-xs font-bold"
                          >
                            ✓ Guardar
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-xs font-bold"
                          >
                            ✕ Cancelar
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 sm:px-6 py-4">
                        <img
                          src={producto.img}
                          alt={producto.nombre}
                          className="w-12 h-12 object-cover rounded-lg"
                          onError={(e) => (e.currentTarget.src = '/logo.jpg')}
                        />
                      </td>
                      <td className="px-4 sm:px-6 py-4 font-bold text-sm">{producto.nombre}</td>
                      <td className="px-4 sm:px-6 py-4 text-yellow-500 font-bold">${producto.precio.toLocaleString()}</td>
                      <td className="px-4 sm:px-6 py-4 text-xs text-gray-400 line-clamp-2">
                        {producto.desc}
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <button
                          onClick={() => handleEdit(producto)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-xs font-bold"
                        >
                          ✏️ Editar
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
        <p className="text-blue-400 text-sm">
          <i className="fas fa-info-circle mr-2"></i>
          Total de productos: <strong>{productos.length}</strong>
        </p>
      </div>
    </div>
  );
}
