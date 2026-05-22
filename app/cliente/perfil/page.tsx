'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ClientProfile() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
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
          <h1 className="text-2xl font-bold mb-4">Meu Perfil</h1>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Nome</label>
              <p className="text-lg">{profile?.user?.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="text-lg">{profile?.user?.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Telefone</label>
              <p className="text-lg">{profile?.user?.phone || 'Não informado'}</p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Próximos Agendamentos</h2>
          {profile?.upcomingAppointments?.length > 0 ? (
            <div className="space-y-4">
              {profile.upcomingAppointments.map((apt: any) => (
                <div key={apt._id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{apt.serviceId?.name}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(apt.date).toLocaleDateString('pt-BR')} às {apt.startTime}
                      </p>
                      <p className="text-sm text-gray-600">
                        Barbeiro: {apt.barberId?.userId?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">R$ {apt.serviceId?.price?.toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        apt.status === 'confirmado' ? 'bg-green-100 text-green-800' :
                        apt.status === 'agendado' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Nenhum agendamento futuro</p>
          )}
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Histórico de Agendamentos</h2>
          {profile?.appointmentHistory?.length > 0 ? (
            <div className="space-y-4">
              {profile.appointmentHistory.map((apt: any) => (
                <div key={apt._id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{apt.serviceId?.name}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(apt.date).toLocaleDateString('pt-BR')} às {apt.startTime}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      apt.status === 'concluido' ? 'bg-green-100 text-green-800' :
                      apt.status === 'cancelado' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Nenhum histórico disponível</p>
          )}
        </div>
      </div>
    </div>
  );
}
