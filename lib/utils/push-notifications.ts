import webpush from 'web-push';

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || '';

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    'mailto:contato@barbearia.com',
    vapidPublicKey,
    vapidPrivateKey
  );
}

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export async function sendPushNotification(
  subscription: PushSubscription,
  payload: {
    title: string;
    body: string;
    icon?: string;
    badge?: string;
    data?: any;
  }
) {
  try {
    if (!vapidPublicKey || !vapidPrivateKey) {
      console.warn('VAPID keys não configuradas');
      return { success: false, error: 'VAPID keys não configuradas' };
    }

    await webpush.sendNotification(
      subscription,
      JSON.stringify(payload)
    );

    return { success: true };
  } catch (error: any) {
    console.error('Erro ao enviar push notification:', error);
    return { success: false, error: error.message };
  }
}

export async function sendAppointmentNotification(
  subscription: PushSubscription,
  type: 'created' | 'confirmed' | 'reminder' | 'cancelled',
  appointmentData: {
    serviceName: string;
    date: string;
    time: string;
  }
) {
  const messages = {
    created: {
      title: 'Agendamento Criado',
      body: `Seu agendamento de ${appointmentData.serviceName} foi criado para ${appointmentData.date} às ${appointmentData.time}`
    },
    confirmed: {
      title: 'Agendamento Confirmado',
      body: `Seu agendamento de ${appointmentData.serviceName} foi confirmado para ${appointmentData.date} às ${appointmentData.time}`
    },
    reminder: {
      title: 'Lembrete de Agendamento',
      body: `Você tem um agendamento de ${appointmentData.serviceName} amanhã às ${appointmentData.time}`
    },
    cancelled: {
      title: 'Agendamento Cancelado',
      body: `Seu agendamento de ${appointmentData.serviceName} para ${appointmentData.date} foi cancelado`
    }
  };

  const message = messages[type];

  return sendPushNotification(subscription, {
    title: message.title,
    body: message.body,
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    data: {
      type,
      ...appointmentData
    }
  });
}
