interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = 'Busca tu hamburguesa...' }: Props) {
  return (
    <div className="relative w-full max-w-2xl mx-auto mb-8">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onChange('');
        }}
        placeholder={placeholder}
        className="w-full px-4 py-3 pl-10 bg-white/10 border border-yellow-500/30 rounded-2xl
                   text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500
                   focus:bg-white/20 transition-all"
      />
      <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-yellow-500 opacity-60"></i>
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
        >
          <i className="fas fa-times"></i>
        </button>
      )}
    </div>
  );
}
