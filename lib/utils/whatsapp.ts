interface WhatsAppMessage {
  to: string;
  template: string;
  variables: string[];
}

export class WhatsAppService {
  private apiUrl: string;
  private token: string;
  private phoneNumberId: string;

  constructor() {
    this.apiUrl = process.env.WHATSAPP_API_URL || '';
    this.token = process.env.WHATSAPP_API_TOKEN || '';
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
  }

  async sendMessage(message: WhatsAppMessage) {
    if (!this.apiUrl || !this.token || !this.phoneNumberId) {
      console.warn('WhatsApp API não configurada');
      return { success: false, error: 'WhatsApp API não configurada' };
    }

    try {
      const response = await fetch(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: message.to,
            type: 'template',
            template: {
              name: message.template,
              language: {
                code: 'pt_BR'
              },
              components: [
                {
                  type: 'body',
                  parameters: message.variables.map(v => ({
                    type: 'text',
                    text: v
                  }))
                }
              ]
            }
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Erro ao enviar mensagem');
      }

      return { success: true, data };
    } catch (error: any) {
      console.error('Erro ao enviar WhatsApp:', error);
      return { success: false, error: error.message };
    }
  }

  async sendAppointmentConfirmation(
    phone: string,
    clientName: string,
    serviceName: string,
    date: string,
    time: string
  ) {
    return this.sendMessage({
      to: phone,
      template: 'appointment_confirmation',
      variables: [clientName, serviceName, date, time]
    });
  }

  async sendAppointmentReminder(
    phone: string,
    clientName: string,
    serviceName: string,
    date: string,
    time: string
  ) {
    return this.sendMessage({
      to: phone,
      template: 'appointment_reminder',
      variables: [clientName, serviceName, date, time]
    });
  }

  async sendAppointmentCancellation(
    phone: string,
    clientName: string,
    serviceName: string,
    date: string,
    time: string
  ) {
    return this.sendMessage({
      to: phone,
      template: 'appointment_cancellation',
      variables: [clientName, serviceName, date, time]
    });
  }
}

export const whatsappService = new WhatsAppService();
