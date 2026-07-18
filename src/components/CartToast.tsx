interface CartToastProps {
  producto: {
    nombre: string;
    img: string;
    cantidad: number;
  };
  totalItems: number;
}

export default function CartToast({ producto, totalItems }: CartToastProps) {
  return (
    <div className="flex items-center gap-3">
      <img
        src={producto.img}
        alt={producto.nombre}
        className="w-10 h-10 rounded-lg object-cover"
        onError={(e) => (e.currentTarget.src = '/logo.jpg')}
      />
      <div className="flex-1">
        <p className="text-sm font-black">{producto.nombre}</p>
        <p className="text-xs opacity-80">+{producto.cantidad} | Carrito: {totalItems}</p>
      </div>
    </div>
  );
}
