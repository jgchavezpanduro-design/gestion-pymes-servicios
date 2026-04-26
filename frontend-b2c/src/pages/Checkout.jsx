import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    direccion_entrega: '',
    notas: '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [user]);

  const fetchCart = async () => {
    try {
      const res = await api.get('/b2c/carrito');
      if (!res.items || res.items.length === 0) {
        navigate('/cart');
        return;
      }
      setCartItems(res.items);

      // Pre-fill dirección si el usuario tiene una
      if (user.direccion) {
        setFormData(prev => ({ ...prev, direccion_entrega: user.direccion }));
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      navigate('/cart');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await api.post('/b2c/checkout', formData);
      alert(`Pedido #${res.pedido_id} creado exitosamente`);
      navigate('/orders');
    } catch (error) {
      console.error('Error en checkout:', error);
      alert(error.error || 'Error al procesar el pedido');
    } finally {
      setSubmitting(false);
    }
  };

  const cartTotal = cartItems.reduce((sum, item) => {
    return sum + (parseFloat(item.precio_unitario) * parseFloat(item.cantidad));
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="mt-6 text-slate-500 font-medium animate-pulse">Cargando carrito...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {/* Header Glassmorphism */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight text-emerald-600 font-[var(--font-display)] flex items-center gap-2">
            <span className="text-3xl">💳</span> Finalizar Compra
          </h1>
          <button
            onClick={() => navigate('/cart')}
            className="bg-white text-slate-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition shadow-sm ring-1 ring-slate-200 flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
            </svg>
            Volver al Carrito
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información de Envío */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-white">
              <h2 className="text-2xl font-bold text-slate-800 font-[var(--font-display)] mb-6">Información de Entrega</h2>

              <div className="space-y-5">
                <div>
                  <label htmlFor="direccion_entrega" className="block text-sm font-medium text-slate-700 mb-2">
                    Dirección de Entrega
                  </label>
                  <textarea
                    id="direccion_entrega"
                    required
                    value={formData.direccion_entrega}
                    onChange={(e) => setFormData({ ...formData, direccion_entrega: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all duration-200 bg-white/50 focus:bg-white"
                    placeholder="Av. Principal 123, Departamento 4, Distrito"
                  />
                </div>

                <div>
                  <label htmlFor="notas" className="block text-sm font-medium text-slate-700 mb-2">
                    Notas Adicionales
                  </label>
                  <textarea
                    id="notas"
                    value={formData.notas}
                    onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all duration-200 bg-white/50 focus:bg-white"
                    placeholder="Referencias, horario de entrega preferido, etc."
                  />
                </div>
              </div>
            </div>

            {/* Resumen de Items */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-white">
              <h2 className="text-2xl font-bold text-slate-800 font-[var(--font-display)] mb-6">Productos en tu Pedido</h2>
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                    <div className="flex items-center gap-4">
                      {item.imagen ? (
                        <img
                          src={item.imagen}
                          alt={item.nombre}
                          className="w-16 h-16 object-cover rounded-xl shadow-sm"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl flex items-center justify-center shadow-sm">
                          <span className="text-2xl">🍎</span>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-800">{item.nombre}</p>
                        <p className="text-sm text-slate-500">
                          {item.cantidad} {item.unidad} x S/ {item.precio_unitario}
                        </p>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-emerald-600 font-[var(--font-display)]">
                      S/ {item.subtotal.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Resumen del Pedido */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 p-8 sticky top-24 border border-white">
              <h2 className="text-2xl font-bold text-slate-800 font-[var(--font-display)] mb-6">Resumen del Pago</h2>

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

              <div className="mb-6 p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
                <h3 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                  </svg>
                  Método de Pago
                </h3>
                <p className="text-sm text-emerald-700 leading-relaxed">
                  Pago contra entrega (efectivo o Yape/Plin)
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 rounded-xl font-bold hover:from-emerald-600 hover:to-teal-600 transition shadow-md shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Procesando...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                      <path fillRule="evenodd" d="M4.5 2A2.5 2.5 0 0 0 2 4.5v9A2.5 2.5 0 0 0 4.5 16h9a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 13.5 2h-9ZM6 5a.75.75 0 0 1 .75.75v1.5h1.5A.75.75 0 0 1 9 8.5v1.5a.75.75 0 0 1-.75.75h-1.5v1.5a.75.75 0 0 1-1.5 0v-1.5h-1.5A.75.75 0 0 1 3 10v-1.5a.75.75 0 0 1 .75-.75h1.5v-1.5A.75.75 0 0 1 6 5Zm9 4.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0 4a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z" clipRule="evenodd" />
                    </svg>
                    Confirmar Pedido
                  </>
                )}
              </button>

              <p className="text-xs text-slate-500 text-center mt-4 leading-relaxed">
                Al confirmar, aceptas nuestros términos y condiciones
              </p>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
