'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }

    if (status === 'authenticated' && session?.user?.role !== 'admin') {
      router.push('/');
    }

    if (status === 'authenticated') {
      fetchStats();
    }
  }, [status]);

  const fetchStats = async () => {
    try {
      let url = '/api/admin/stats';
      const params = new URLSearchParams();

      if (dateRange.startDate) params.append('startDate', dateRange.startDate);
      if (dateRange.endDate) params.append('endDate', dateRange.endDate);

      if (params.toString()) url += `?${params.toString()}`;

      const res = await fetch(url);
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateFilter = () => {
    fetchStats();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-4">Dashboard Administrativo</h1>

          <div className="bg-white shadow rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium mb-3">Filtrar por período</h3>
            <div className="flex gap-4 items-end">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Data Início</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  className="border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Data Fim</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  className="border rounded px-3 py-2"
                />
              </div>
              <button
                onClick={handleDateFilter}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Filtrar
              </button>
              <button
                onClick={() => {
                  setDateRange({ startDate: '', endDate: '' });
                  setTimeout(fetchStats, 100);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              >
                Limpar
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Clientes</h3>
            <p className="text-3xl font-bold text-blue-600">{stats?.stats?.totalClients || 0}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Barbeiros Ativos</h3>
            <p className="text-3xl font-bold text-green-600">{stats?.stats?.totalBarbers || 0}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Agendamentos</h3>
            <p className="text-3xl font-bold text-purple-600">{stats?.stats?.totalAppointments || 0}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Receita Total</h3>
            <p className="text-3xl font-bold text-yellow-600">
              R$ {stats?.stats?.totalRevenue?.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Agendamentos por Status</h2>
            <div className="space-y-3">
              {stats?.appointmentsByStatus?.map((item: any) => (
                <div key={item._id} className="flex justify-between items-center">
                  <span className="capitalize">{item._id}</span>
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Receita por Método</h2>
            <div className="space-y-3">
              {stats?.revenueByMethod?.map((item: any) => (
                <div key={item._id} className="flex justify-between items-center">
                  <div>
                    <span className="capitalize">{item._id?.replace('_', ' ')}</span>
                    <span className="text-xs text-gray-500 ml-2">({item.count})</span>
                  </div>
                  <span className="font-semibold">R$ {item.total?.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Top 5 Barbeiros</h2>
          <div className="space-y-3">
            {stats?.topBarbers?.map((barber: any, index: number) => (
              <div key={barber._id} className="flex justify-between items-center border-b pb-2">
                <div>
                  <span className="font-medium">#{index + 1} {barber.userData?.[0]?.name}</span>
                </div>
                <span className="text-sm text-gray-600">
                  {barber.totalAppointments} agendamentos
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Agendamentos Recentes</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Serviço</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats?.recentAppointments?.map((apt: any) => (
                  <tr key={apt._id}>
                    <td className="px-4 py-3 text-sm">{apt.clientId?.name}</td>
                    <td className="px-4 py-3 text-sm">{apt.serviceId?.name}</td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(apt.date).toLocaleDateString('pt-BR')} {apt.startTime}
                    </td>
                    <td className="px-4 py-3 text-sm">R$ {apt.serviceId?.price?.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 text-xs rounded ${
                        apt.status === 'concluido' ? 'bg-green-100 text-green-800' :
                        apt.status === 'confirmado' ? 'bg-blue-100 text-blue-800' :
                        apt.status === 'cancelado' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
