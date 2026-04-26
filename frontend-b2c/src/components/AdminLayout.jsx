import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: '◈' },
    { name: 'Pedidos', path: '/admin/pedidos', icon: '◎' },
    { name: 'Clientes', path: '/admin/clientes', icon: '◑' },
    { name: 'Productos', path: '/admin/productos', icon: '◈' },
    { name: 'Por cobrar (CxC)', path: '/admin/cxc', icon: '▲' },
    { name: 'Gastos', path: '/admin/gastos', icon: '◆' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-[#0C447C] text-white flex flex-col h-full shadow-2xl z-10">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-xl font-bold tracking-tight">Frutería Ramiro</h1>
          <p className="text-xs text-white/60 mt-1 uppercase tracking-wider">{user?.nombre || 'Administrador'}</p>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <div className="px-4 text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Menú Principal</div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-6 py-3 text-sm transition-all duration-200 ${
                    isActive 
                      ? 'bg-white/15 text-white border-l-4 border-white font-medium' 
                      : 'text-white/70 hover:bg-white/5 hover:text-white border-l-4 border-transparent'
                  }`}
                >
                  <span className="text-lg opacity-80">{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <span className="text-lg">←</span> Salir
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <main className="flex-1 overflow-y-auto p-8 bg-gray-50/50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
