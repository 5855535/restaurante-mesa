import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Tabs from './components/Tabs';
import MenuGrid from './components/MenuGrid';
import CartModal from './components/CartModal';

function App() {
  const [categoriaActual, setCategoriaActual] = useState('hamburguesas');
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <CartProvider>
      <div className="min-h-screen bg-[#0f0f0f] text-white">
        <Navbar onCartClick={() => setIsCartOpen(true)} />
        <Hero />
        <Tabs
          categoriaActual={categoriaActual}
          onChange={setCategoriaActual}
        />
        <MenuGrid categoria={categoriaActual} />
        <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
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
    </CartProvider>
  );
}

export default App;
