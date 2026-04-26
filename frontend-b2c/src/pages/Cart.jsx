import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [user]);

  const fetchCart = async () => {
    try {
      setSyncing(true);
      const res = await api.get('/b2c/carrito');
      setCartItems(res.items || []);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdateQuantity = async (itemId, newCantidad) => {
    if (newCantidad <= 0) {
      handleRemoveItem(itemId);
      return;
    }

    try {
      setSyncing(true);
      await api.put(`/b2c/carrito/items/${itemId}`, { cantidad: newCantidad });
      await fetchCart();
    } catch (error) {
      console.error('Error updating quantity:', error);
      alert('Error al actualizar cantidad');
    } finally {
      setSyncing(false);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      setSyncing(true);
      await api.delete(`/b2c/carrito/items/${itemId}`);
      await fetchCart();
    } catch (error) {
      console.error('Error removing item:', error);
      alert('Error al eliminar item');
    } finally {
      setSyncing(false);
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('El carrito está vacío');
      return;
    }
    navigate('/checkout');
  };

  const cartTotal = cartItems.reduce((sum, item) => {
    return sum + (parseFloat(item.precio_unitario) * parseFloat(item.cantidad));
  }, 0);

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {/* Header Glassmorphism */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight text-emerald-600 font-[var(--font-display)] flex items-center gap-2">
            <span className="text-3xl">🛒</span> Mi Carrito
          </h1>
          <button
            onClick={() => navigate('/')}
            className="bg-white text-slate-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition shadow-sm ring-1 ring-slate-200 flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
            </svg>
            Volver al Catálogo
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {syncing ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="mt-6 text-slate-500 font-medium animate-pulse">Sincronizando carrito...</p>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="text-6xl mb-4 opacity-50">🛒</div>
            <h2 className="text-xl font-bold text-slate-700 mb-2">Tu carrito está vacío</h2>
            <p className="text-slate-500 max-w-sm mx-auto mb-6">Agrega productos frescos para comenzar tu compra</p>
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition shadow-md shadow-emerald-500/20"
            >
              Explorar Productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Lista de Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-md ring-1 ring-slate-100 hover:ring-emerald-100 transition-all duration-300 p-5 flex items-center gap-5">
                  {item.imagen ? (
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      className="w-24 h-24 object-cover rounded-xl shadow-sm group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl flex items-center justify-center shadow-sm">
                      <span className="text-4xl group-hover:scale-110 transition-transform duration-300">🍎</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-slate-800 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">{item.nombre}</h3>
                    <p className="text-sm text-slate-500">
                      S/ {item.precio_unitario} / {item.unidad}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-1">
                    <button
                      onClick={() => handleUpdateQuantity(item.id, parseFloat(item.cantidad) - 1)}
                      className="w-9 h-9 rounded-lg bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 flex items-center justify-center transition-colors shadow-sm text-lg font-medium"
                    >
                      −
                    </button>
                    <span className="w-12 text-center font-bold text-slate-800">{item.cantidad}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, parseFloat(item.cantidad) + 1)}
                      className="w-9 h-9 rounded-lg bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 flex items-center justify-center transition-colors shadow-sm text-lg font-medium"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-black text-emerald-600 font-[var(--font-display)] tracking-tight">
                      <span className="text-sm font-medium text-slate-500 mr-1">S/</span>{item.subtotal.toFixed(2)}
                    </p>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-500 hover:text-red-600 text-sm mt-2 font-medium transition-colors flex items-center justify-end gap-1 ml-auto"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
                      </svg>
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Resumen */}
            <div className="lg:col-span-1">
              <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 p-8 sticky top-24 border border-white">
                <h2 className="text-2xl font-bold text-slate-800 font-[var(--font-display)] mb-6">Resumen del Pedido</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-medium">S/ {cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Envío</span>
                    <span className="font-semibold text-emerald-600">Gratis</span>
                  </div>
                  <div className="border-t border-slate-100 pt-4 mt-4">
                    <div className="flex justify-between text-2xl font-bold">
                      <span className="text-slate-900">Total</span>
                      <span className="text-emerald-600 font-[var(--font-display)] tracking-tight">
                        <span className="text-lg font-medium text-slate-500 mr-1">S/</span>{cartTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 rounded-xl font-bold hover:from-emerald-600 hover:to-teal-600 transition shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M4.5 2A2.5 2.5 0 0 0 2 4.5v9A2.5 2.5 0 0 0 4.5 16h9a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 13.5 2h-9ZM6 5a.75.75 0 0 1 .75.75v1.5h1.5A.75.75 0 0 1 9 8.5v1.5a.75.75 0 0 1-.75.75h-1.5v1.5a.75.75 0 0 1-1.5 0v-1.5h-1.5A.75.75 0 0 1 3 10v-1.5a.75.75 0 0 1 .75-.75h1.5v-1.5A.75.75 0 0 1 6 5Zm9 4.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0 4a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z" clipRule="evenodd" />
                  </svg>
                  Proceder al Pago
                </button>

                <p className="text-xs text-slate-500 text-center mt-4 leading-relaxed">
                  Pago contra entrega o en tienda.<br />
                  <span className="text-emerald-600 font-medium">✓ Entrega garantizada</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
