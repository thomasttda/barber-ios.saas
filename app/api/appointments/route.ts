import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Appointment from '@/lib/db/models/Appointment';
import Barber from '@/lib/db/models/Barber';
import Service from '@/lib/db/models/Service';
import { withAuth } from '@/lib/auth/middleware';

async function handler(req: Request, context: any, user: any) {
  try {
    await connectDB();

    if (req.method === 'GET') {
      const { searchParams } = new URL(req.url);
      const barberId = searchParams.get('barberId');
      const clientId = searchParams.get('clientId');
      const status = searchParams.get('status');
      const startDate = searchParams.get('startDate');
      const endDate = searchParams.get('endDate');

      const query: any = {};

      if (barberId) query.barberId = barberId;
      if (clientId) query.clientId = clientId;
      if (status) query.status = status;

      if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) query.date.$lte = new Date(endDate);
      }

      const appointments = await Appointment.find(query)
        .populate('clientId', 'name email phone')
        .populate('barberId')
        .populate('serviceId', 'name duration price')
        .sort({ date: 1, startTime: 1 });

      return NextResponse.json({ appointments });
    }

    if (req.method === 'POST') {
      const { barberId, serviceId, date, startTime } = await req.json();

      if (!barberId || !serviceId || !date || !startTime) {
        return NextResponse.json(
          { error: 'Dados incompletos' },
          { status: 400 }
        );
      }

      // Verificar se o serviço existe
      const service = await Service.findById(serviceId);
      if (!service) {
        return NextResponse.json(
          { error: 'Serviço não encontrado' },
          { status: 404 }
        );
      }

      // Calcular horário de término
      const [hours, minutes] = startTime.split(':').map(Number);
      const endMinutes = hours * 60 + minutes + service.duration;
      const endHours = Math.floor(endMinutes / 60);
      const endMins = endMinutes % 60;
      const endTime = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;

      // Verificar conflitos de horário
      const appointmentDate = new Date(date);
      const conflicts = await Appointment.findOne({
        barberId,
        date: appointmentDate,
        status: { $nin: ['cancelado', 'nao_compareceu'] },
        $or: [
          {
            $and: [
              { startTime: { $lte: startTime } },
              { endTime: { $gt: startTime } }
            ]
          },
          {
            $and: [
              { startTime: { $lt: endTime } },
              { endTime: { $gte: endTime } }
            ]
          },
          {
            $and: [
              { startTime: { $gte: startTime } },
              { endTime: { $lte: endTime } }
            ]
          }
        ]
      });

      if (conflicts) {
        return NextResponse.json(
          { error: 'Horário não disponível' },
          { status: 409 }
        );
      }

      const appointment = await Appointment.create({
        clientId: user.id,
        barberId,
        serviceId,
        date: appointmentDate,
        startTime,
        endTime,
        status: 'agendado',
      });

      const populatedAppointment = await Appointment.findById(appointment._id)
        .populate('clientId', 'name email phone')
        .populate('barberId')
        .populate('serviceId', 'name duration price');

      return NextResponse.json(
        {
          message: 'Agendamento criado com sucesso',
          appointment: populatedAppointment
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { error: 'Método não permitido' },
      { status: 405 }
    );
  } catch (error: any) {
    console.error('Erro na API de agendamentos:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
export const POST = withAuth(handler);
