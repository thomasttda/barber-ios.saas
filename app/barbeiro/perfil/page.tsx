'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function BarberProfile() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }

    if (status === 'authenticated' && session?.user?.role !== 'barbeiro') {
      router.push('/');
    }

    if (status === 'authenticated') {
      fetchProfile();
    }
  }, [status]);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      setProfile(data);
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId: string, status: string) => {
    try {
      const res = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        fetchProfile();
      }
    } catch (error) {
      console.error('Erro ao atualizar agendamento:', error);
    }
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
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold mb-4">Perfil do Barbeiro</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Nome</label>
              <p className="text-lg">{profile?.user?.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Avaliação</label>
              <p className="text-lg">⭐ {profile?.barberProfile?.rating?.toFixed(1) || '0.0'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Total de Avaliações</label>
              <p className="text-lg">{profile?.barberProfile?.totalReviews || 0}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-2">Agendamentos Hoje</h3>
            <p className="text-3xl font-bold text-blue-600">{profile?.stats?.appointmentsToday || 0}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-2">Próximos Agendamentos</h3>
            <p className="text-3xl font-bold text-green-600">{profile?.stats?.upcomingCount || 0}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Próximos Agendamentos</h2>
          {profile?.upcomingAppointments?.length > 0 ? (
            <div className="space-y-4">
              {profile.upcomingAppointments.map((apt: any) => (
                <div key={apt._id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold">{apt.serviceId?.name}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(apt.date).toLocaleDateString('pt-BR')} às {apt.startTime}
                      </p>
                      <p className="text-sm text-gray-600">
                        Cliente: {apt.clientId?.name} - {apt.clientId?.phone}
                      </p>
                      <p className="text-sm text-gray-600">
                        Duração: {apt.serviceId?.duration} min
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">R$ {apt.serviceId?.price?.toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        apt.status === 'confirmado' ? 'bg-green-100 text-green-800' :
                        apt.status === 'agendado' ? 'bg-blue-100 text-blue-800' :
                        apt.status === 'em_andamento' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {apt.status === 'agendado' && (
                      <button
                        onClick={() => updateAppointmentStatus(apt._id, 'confirmado')}
                        className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                      >
                        Confirmar
                      </button>
                    )}
                    {apt.status === 'confirmado' && (
                      <button
                        onClick={() => updateAppointmentStatus(apt._id, 'em_andamento')}
                        className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                      >
                        Iniciar
                      </button>
                    )}
                    {apt.status === 'em_andamento' && (
                      <button
                        onClick={() => updateAppointmentStatus(apt._id, 'concluido')}
                        className="px-3 py-1 bg-purple-500 text-white text-sm rounded hover:bg-purple-600"
                      >
                        Concluir
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Nenhum agendamento futuro</p>
          )}
        </div>
      </div>
    </div>
  );
}
