import { useState, lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import AuthGuard from './components/AuthGuard';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Tabs from './components/Tabs';
import SearchBar from './components/SearchBar';
import MenuGrid from './components/MenuGrid';

const CartModal = lazy(() => import('./components/CartModal'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
});

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-screen bg-[#0f0f0f]">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
  </div>
);

function App() {
  const [categoriaActual, setCategoriaActual] = useState('hamburguesas');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthGuard>
          <CartProvider>
            {isAdminOpen ? (
              <Suspense fallback={<LoadingFallback />}>
                <AdminPage onClose={() => setIsAdminOpen(false)} />
              </Suspense>
            ) : isHistoryOpen ? (
              <Suspense fallback={<LoadingFallback />}>
                <OrderHistory onClose={() => setIsHistoryOpen(false)} />
              </Suspense>
            ) : (
              <div className="min-h-screen bg-[#0f0f0f] text-white">
                <Navbar
                  onCartClick={() => setIsCartOpen(true)}
                  onHistoryClick={() => setIsHistoryOpen(true)}
                  onAdminClick={() => setIsAdminOpen(true)}
                />
                <Hero />
                <Tabs
                  categoriaActual={categoriaActual}
                  onChange={setCategoriaActual}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                  <SearchBar value={searchTerm} onChange={setSearchTerm} />
                </div>
                <MenuGrid categoria={categoriaActual} searchTerm={searchTerm} />
                <Suspense fallback={null}>
                  <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
                </Suspense>
                <Toaster
                  position="top-center"
                  toastOptions={{
                    style: {
                      background: '#f9d423',
                      color: '#000',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      fontStyle: 'italic',
                      fontSize: '12px'
                    }
                  }}
                />
              </div>
            )}
          </CartProvider>
        </AuthGuard>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
