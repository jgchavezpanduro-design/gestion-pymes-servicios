import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../services/api';

export default function Dashboard() {
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResumen = async () => {
      try {
        const data = await api.get('/admin/resumen');
        setResumen(data);
      } catch (err) {
        console.error('Error fetching admin resumen', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResumen();
  }, []);

  const fmt = n => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Panel general</h1>
        <p className="text-gray-500 mt-1">Resumen de la operación del día</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0C447C]"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Ventas Hoy</p>
            <p className="text-3xl font-bold text-[#1D9E75]">{fmt(resumen?.ventas_hoy)}</p>
          </div>
          
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Pedidos Hoy</p>
            <p className="text-3xl font-bold text-[#0C447C]">{resumen?.pedidos_hoy || 0}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Por cobrar</p>
            <p className="text-3xl font-bold text-[#854F0B]">{fmt(resumen?.cxc_total)}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Cobros vencidos</p>
            <p className="text-3xl font-bold text-[#A32D2D]">{resumen?.alertas_vencidas || 0}</p>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Pedidos recientes</h2>
          <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-xl">
            Modulo de pedidos en construcción...
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Alertas de cobro</h2>
          <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-xl">
            Modulo de alertas en construcción...
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
