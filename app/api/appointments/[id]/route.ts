import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Appointment from '@/lib/db/models/Appointment';
import { withAuth } from '@/lib/auth/middleware';

async function handler(
  req: Request,
  { params }: { params: { id: string } },
  user: any
) {
  try {
    await connectDB();

    const appointmentId = params.id;

    if (req.method === 'GET') {
      const appointment = await Appointment.findById(appointmentId)
        .populate('clientId', 'name email phone')
        .populate('barberId')
        .populate('serviceId', 'name duration price');

      if (!appointment) {
        return NextResponse.json(
          { error: 'Agendamento não encontrado' },
          { status: 404 }
        );
      }

      return NextResponse.json({ appointment });
    }

    if (req.method === 'PATCH') {
      const updates = await req.json();

      const appointment = await Appointment.findById(appointmentId);

      if (!appointment) {
        return NextResponse.json(
          { error: 'Agendamento não encontrado' },
          { status: 404 }
        );
      }

      // Verificar permissões
      if (
        user.role !== 'admin' &&
        user.role !== 'barbeiro' &&
        appointment.clientId.toString() !== user.id
      ) {
        return NextResponse.json(
          { error: 'Sem permissão para atualizar este agendamento' },
          { status: 403 }
        );
      }

      Object.assign(appointment, updates);
      await appointment.save();

      const updatedAppointment = await Appointment.findById(appointmentId)
        .populate('clientId', 'name email phone')
        .populate('barberId')
        .populate('serviceId', 'name duration price');

      return NextResponse.json({
        message: 'Agendamento atualizado com sucesso',
        appointment: updatedAppointment,
      });
    }

    if (req.method === 'DELETE') {
      const appointment = await Appointment.findById(appointmentId);

      if (!appointment) {
        return NextResponse.json(
          { error: 'Agendamento não encontrado' },
          { status: 404 }
        );
      }

      // Verificar permissões
      if (
        user.role !== 'admin' &&
        appointment.clientId.toString() !== user.id
      ) {
        return NextResponse.json(
          { error: 'Sem permissão para cancelar este agendamento' },
          { status: 403 }
        );
      }

      appointment.status = 'cancelado';
      await appointment.save();

      return NextResponse.json({
        message: 'Agendamento cancelado com sucesso',
      });
    }

    return NextResponse.json(
      { error: 'Método não permitido' },
      { status: 405 }
    );
  } catch (error: any) {
    console.error('Erro na API de agendamento:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
export const PATCH = withAuth(handler);
export const DELETE = withAuth(handler);
