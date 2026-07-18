export default function Hero() {
  return (
    <div className="relative py-8 sm:py-20 overflow-hidden bg-black flex items-center justify-center border-b border-white/5">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-32 sm:w-48 h-32 sm:h-48 bg-red-600 rounded-full filter blur-[60px] sm:blur-[80px]"></div>
        <div className="absolute bottom-0 right-0 w-32 sm:w-48 h-32 sm:h-48 bg-yellow-500 rounded-full filter blur-[60px] sm:blur-[80px]"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="text-3xl sm:text-6xl md:text-7xl font-black mb-4 italic tracking-tighter uppercase leading-tight">
          CALMA TU <span className="text-yellow-500">HAMBRE</span> <br className="sm:hidden" />
          DE <span className="text-red-600">BESTIA</span>
        </h2>
      </div>
    </div>
  );
}