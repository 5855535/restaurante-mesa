export function ProductCardSkeleton() {
  return (
    <div className="card-monster rounded-2xl overflow-hidden shadow-lg animate-pulse">
      <div className="w-full h-48 bg-gray-700" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-gray-700 rounded w-3/4" />
        <div className="h-3 bg-gray-700 rounded w-full" />
        <div className="h-3 bg-gray-700 rounded w-2/3" />
        <div className="flex gap-2 mt-4">
          <div className="h-9 bg-yellow-600 rounded-xl flex-1" />
          <div className="h-9 bg-blue-600 rounded-xl w-10" />
        </div>
      </div>
    </div>
  );
}

export function MenuGridSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function BebidasSkeleton() {
  return (
    <div className="space-y-4 max-h-[260px] overflow-y-auto pr-2">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center justify-between bg-zinc-700 p-4 rounded-2xl animate-pulse">
          <div className="h-4 bg-zinc-600 rounded w-24" />
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-zinc-600 rounded-xl" />
            <div className="w-8 h-8 bg-zinc-600 rounded-xl" />
            <div className="w-8 h-8 bg-zinc-600 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorRetry({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-4">
      <div className="text-red-500 text-center">
        <p className="font-bold mb-2">❌ {message}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-600 transition-colors"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}
