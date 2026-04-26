import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const [productos, setProductos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [loading, setLoading] = useState(true);
  const [negocioId, setLocalNegocioId] = useState(null);

  const navigate = useNavigate();
  const { addItem, setNegocioId: setCartNegocioId } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    // Obtener negocio_id de URL o localStorage
    const params = new URLSearchParams(window.location.search);
    const id = params.get('negocio_id') || localStorage.getItem('negocio_id');

    if (id) {
      setLocalNegocioId(id);
      localStorage.setItem('negocio_id', id);
      setCartNegocioId(id);
    }
  }, []);

  useEffect(() => {
    if (negocioId) {
      fetchProductos();
    }
  }, [negocioId, filtro]);

  const fetchProductos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/b2c/productos', {
        params: { negocio_id: negocioId, buscar: filtro }
      });
      setProductos(res);
    } catch (error) {
      console.error('Error fetching productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (producto) => {
    if (!user) {
      navigate('/login');
      return;
    }

    addItem({
      producto_id: producto.id,
      nombre: producto.nombre,
      precio_unitario: producto.precio_venta,
      cantidad: 1,
      unidad: producto.unidad,
      imagen: producto.imagen,
    });

    // En lugar de alert, se podría usar un toast moderno
    // Para simplificar, mantenemos el alert
    alert(`${producto.nombre} agregado al carrito`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {/* Header Glassmorphism */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight text-emerald-600 font-[var(--font-display)] flex items-center gap-2">
            <span className="text-3xl">🍋</span> FreshMarket
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/cart')}
              className="relative bg-emerald-50 text-emerald-600 p-2.5 rounded-full hover:bg-emerald-100 transition-colors shadow-sm ring-1 ring-emerald-200"
              aria-label="Carrito"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
              </svg>
              {useCart.getState().items.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white shadow-sm">
                  {useCart.getState().items.length}
                </span>
              )}
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-sm font-medium text-slate-600">
                  Hola, <span className="text-slate-900">{user.nombre}</span>
                </div>
                <button
                  onClick={() => navigate('/orders')}
                  className="bg-white text-slate-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 transition shadow-sm ring-1 ring-slate-200"
                >
                  Mis Pedidos
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:from-emerald-600 hover:to-teal-600 transition shadow-md shadow-emerald-500/20"
              >
                Iniciar Sesión
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-white pt-16 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-slate-200">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-emerald-50 blur-3xl opacity-50 pointer-events-none"></div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight font-[var(--font-display)] mb-4">
            Productos frescos, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">directo a tu hogar</span>
          </h2>
          <p className="mt-4 text-lg text-slate-500 mb-8 max-w-2xl mx-auto leading-relaxed">
            Explora nuestro catálogo y descubre la mejor selección de frutas, verduras y productos de primera necesidad, seleccionados especialmente para ti.
          </p>
          
          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="¿Qué estás buscando hoy?"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="block w-full pl-11 pr-4 py-4 border-0 rounded-2xl text-slate-900 bg-white ring-1 ring-slate-200 shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all duration-300 hover:ring-slate-300 placeholder:text-slate-400 text-lg"
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold text-slate-800 font-[var(--font-display)]">Nuestro Catálogo</h3>
          <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">{productos.length} resultados</span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="mt-6 text-slate-500 font-medium animate-pulse">Cargando productos frescos...</p>
          </div>
        ) : (
          <>
            {/* Grid de productos */}
            {productos.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
                <div className="text-6xl mb-4 opacity-50">🛒</div>
                <h4 className="text-xl font-bold text-slate-700 mb-2">No se encontraron productos</h4>
                <p className="text-slate-500 max-w-sm mx-auto">Intenta buscar con otros términos o explora diferentes categorías.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
                {productos.map(producto => (
                  <div key={producto.id} className="group flex flex-col bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl ring-1 ring-slate-100 hover:ring-emerald-100 transition-all duration-300 hover:-translate-y-1">
                    {/* Image Container */}
                    <div className="relative aspect-square overflow-hidden bg-slate-50 flex items-center justify-center">
                      {producto.imagen ? (
                        <img
                          src={producto.imagen}
                          alt={producto.nombre}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
                          <span className="text-6xl drop-shadow-sm group-hover:scale-110 transition-transform duration-300">🍉</span>
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <span className="bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                          {producto.unidad}
                        </span>
                      </div>
                    </div>
                    
                    {/* Card Content */}
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="text-lg font-bold text-slate-800 mb-1 line-clamp-1 group-hover:text-emerald-600 transition-colors">{producto.nombre}</h3>
                      {producto.descripcion && (
                        <p className="text-slate-500 text-sm mb-4 line-clamp-2 min-h-[40px]">{producto.descripcion}</p>
                      )}
                      
                      <div className="mt-auto">
                        <p className="text-xs font-medium text-emerald-600/80 mb-2">
                          Disponible: {producto.stock_actual}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-black text-slate-900 font-[var(--font-display)] tracking-tight">
                            <span className="text-sm font-medium text-slate-500 mr-1">S/</span>{producto.precio_venta}
                          </span>
                          <button
                            onClick={() => handleAddToCart(producto)}
                            className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300 shadow-sm"
                            aria-label="Agregar al carrito"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                              <path fillRule="evenodd" d="M12 3.75a.75.75 0 0 1 .75.75v6.75h6.75a.75.75 0 0 1 0 1.5h-6.75v6.75a.75.75 0 0 1-1.5 0v-6.75H4.5a.75.75 0 0 1 0-1.5h6.75V4.5a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
