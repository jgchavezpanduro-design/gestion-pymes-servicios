import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Orders() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchPedidos();
  }, [user]);

  const fetchPedidos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/b2c/pedidos');
      setPedidos(res);
    } catch (error) {
      console.error('Error fetching pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const verDetalle = async (pedidoId) => {
    try {
      const res = await api.get(`/b2c/pedidos/${pedidoId}`);
      setSelectedPedido(res);
      setShowDetail(true);
    } catch (error) {
      console.error('Error fetching detalle:', error);
    }
  };

  const cerrarDetalle = () => {
    setShowDetail(false);
    setSelectedPedido(null);
  };

  const getEstadoClass = (estado) => {
    const estados = {
      nuevo: 'bg-blue-100 text-blue-700 border-blue-200',
      preparando: 'bg-amber-100 text-amber-700 border-amber-200',
      listo: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      entregado: 'bg-slate-100 text-slate-700 border-slate-200',
      cancelado: 'bg-red-100 text-red-700 border-red-200',
    };
    return estados[estado] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getEstadoLabel = (estado) => {
    const labels = {
      nuevo: 'Nuevo',
      preparando: 'Preparando',
      listo: 'Listo para Entregar',
      entregado: 'Entregado',
      cancelado: 'Cancelado',
    };
    return labels[estado] || estado;
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {/* Header Glassmorphism */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight text-emerald-600 font-[var(--font-display)] flex items-center gap-2">
            <span className="text-3xl">📦</span> Mis Pedidos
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
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="mt-6 text-slate-500 font-medium animate-pulse">Cargando pedidos...</p>
          </div>
        ) : pedidos.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="text-6xl mb-4 opacity-50">📦</div>
            <h2 className="text-xl font-bold text-slate-700 mb-2">No tienes pedidos aún</h2>
            <p className="text-slate-500 max-w-sm mx-auto mb-6">Comienza a comprar para ver tus pedidos aquí</p>
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition shadow-md shadow-emerald-500/20"
            >
              Explorar Productos
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {pedidos.map((pedido) => (
              <div key={pedido.id} className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-white hover:shadow-2xl transition-all duration-300">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 font-[var(--font-display)]">Pedido #{pedido.id}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {new Date(pedido.fecha_pedido).toLocaleString('es-PE', {
                        dateStyle: 'long',
                        timeStyle: 'short'
                      })}
                    </p>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-sm font-bold border ${getEstadoClass(pedido.estado)} shadow-sm`}>
                    {getEstadoLabel(pedido.estado)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-slate-600">
                      Método de pago: <span className="font-semibold text-slate-800">{pedido.metodo_pago}</span>
                    </p>
                    {pedido.notas && (
                      <p className="text-sm text-slate-500 mt-2 flex items-start gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 mt-0.5 shrink-0">
                          <path fillRule="evenodd" d="M15.621 4.379a3 3 0 0 0-4.242 0l-7 7a3 3 0 0 0 4.242 4.243l7-7Zm-2.829-1.415a1 1 0 0 1 1.415 0l7 7a1 1 0 0 1-1.415 1.414l-7-7a1 1 0 0 1 0-1.414ZM4 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm-1 3a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z" clipRule="evenodd" />
                        </svg>
                        {pedido.notas}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-emerald-600 font-[var(--font-display)] tracking-tight">
                      <span className="text-lg font-medium text-slate-500 mr-1">S/</span>{parseFloat(pedido.total).toFixed(2)}
                    </p>
                    <button
                      onClick={() => verDetalle(pedido.id)}
                      className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm mt-2 transition-colors flex items-center justify-end gap-1 ml-auto group-hover:gap-2"
                    >
                      Ver detalle
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path fillRule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal de Detalle */}
      {showDetail && selectedPedido && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white">
            <div className="sticky top-0 bg-white/95 backdrop-blur-xl border-b border-slate-100 p-6 flex justify-between items-center rounded-t-3xl">
              <h2 className="text-2xl font-bold text-slate-800 font-[var(--font-display)]">Detalle del Pedido #{selectedPedido.pedido.id}</h2>
              <button
                onClick={cerrarDetalle}
                className="bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-xl p-2 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M5.75 2a.75.75 0 0 1 .75.75V4h7V2.75a.75.75 0 0 1 1.5 0V4h.25A2.75 2.75 0 0 1 18 6.75v8.5A2.75 2.75 0 0 1 15.25 18H4.75A2.75 2.75 0 0 1 2 15.25v-8.5A2.75 2.75 0 0 1 4.75 4H5V2.75A.75.75 0 0 1 5.75 2Zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75Z" clipRule="evenodd" />
                  </svg>
                  <span>Fecha: {new Date(selectedPedido.pedido.fecha_pedido).toLocaleString('es-PE')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600">Estado:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getEstadoClass(selectedPedido.pedido.estado)}`}>
                    {getEstadoLabel(selectedPedido.pedido.estado)}
                  </span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-slate-800 mb-4 font-[var(--font-display)]">Productos</h3>
              <div className="space-y-3 mb-6">
                {selectedPedido.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                    <div>
                      <p className="font-semibold text-slate-800">{item.nombre}</p>
                      <p className="text-sm text-slate-500">
                        {item.cantidad} {item.tipo_unidad} x S/ {item.precio_unitario}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-emerald-600 font-[var(--font-display)]">S/ {item.subtotal.toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-6">
                <div className="flex justify-between text-3xl font-bold">
                  <span className="text-slate-800 font-[var(--font-display)]">Total</span>
                  <span className="text-emerald-600 font-[var(--font-display)] tracking-tight">
                    <span className="text-lg font-medium text-slate-500 mr-1">S/</span>{parseFloat(selectedPedido.pedido.total).toFixed(2)}
                  </span>
                </div>
              </div>

              {selectedPedido.pedido.notas && (
                <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path fillRule="evenodd" d="M15.621 4.379a3 3 0 0 0-4.242 0l-7 7a3 3 0 0 0 4.242 4.243l7-7Zm-2.829-1.415a1 1 0 0 1 1.415 0l7 7a1 1 0 0 1-1.415 1.414l-7-7a1 1 0 0 1 0-1.414ZM4 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm-1 3a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z" clipRule="evenodd" />
                    </svg>
                    Notas:
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">{selectedPedido.pedido.notas}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
