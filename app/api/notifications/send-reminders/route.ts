import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Appointment from '@/lib/db/models/Appointment';
import User from '@/lib/db/models/User';
import { whatsappService } from '@/lib/utils/whatsapp';

export async function POST(req: Request) {
  try {
    await connectDB();

    // Buscar agendamentos para amanhã que ainda não receberam lembrete
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const endOfTomorrow = new Date(tomorrow);
    endOfTomorrow.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      date: {
        $gte: tomorrow,
        $lte: endOfTomorrow
      },
      status: { $in: ['agendado', 'confirmado'] },
      reminderSent: false
    })
      .populate('clientId', 'name phone')
      .populate('serviceId', 'name')
      .limit(50);

    const results = [];

    for (const appointment of appointments) {
      const client = appointment.clientId as any;
      const service = appointment.serviceId as any;

      if (!client.phone) {
        console.warn(`Cliente ${client.name} sem telefone`);
        continue;
      }

      const result = await whatsappService.sendAppointmentReminder(
        client.phone,
        client.name,
        service.name,
        appointment.date.toLocaleDateString('pt-BR'),
        appointment.startTime
      );

      if (result.success) {
        appointment.reminderSent = true;
        await appointment.save();
        results.push({ appointmentId: appointment._id, success: true });
      } else {
        results.push({
          appointmentId: appointment._id,
          success: false,
          error: result.error
        });
      }
    }

    return NextResponse.json({
      message: 'Lembretes processados',
      total: appointments.length,
      results
    });
  } catch (error: any) {
    console.error('Erro ao enviar lembretes:', error);
    return NextResponse.json(
      { error: 'Erro ao processar lembretes' },
      { status: 500 }
    );
  }
}
