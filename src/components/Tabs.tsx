interface TabsProps {
  categoriaActual: string;
  onChange: (categoria: string) => void;
}

const categorias = [
  { id: 'hamburguesas', label: 'Hamburguesas' },
  { id: 'perros', label: 'Perros Calientes' },
  { id: 'salchipapas', label: 'Salchipapas' },
  { id: 'especiales', label: 'Especiales' },
  { id: 'sandwich', label: 'Sándwich' },
  { id: 'pollo', label: 'Pollo Broaster' },
  { id: 'patacon', label: 'Patacón' },
  { id: 'adiciones', label: 'Adiciones' },
  { id: 'entradas', label: 'Entradas' },
];

export default function Tabs({ categoriaActual, onChange }: TabsProps) {
  return (
    <div className="sticky top-[60px] z-40 bg-[#0f0f0f] border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 py-4 overflow-x-auto hide-scrollbar">
        <div className="flex gap-3 whitespace-nowrap">
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onChange(cat.id)}
              className={`px-6 py-3 rounded-2xl font-bold shadow text-sm uppercase transition-all ${
                categoriaActual === cat.id ? 'tab-active' : 'tab-inactive'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}