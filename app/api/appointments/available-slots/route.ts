import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Appointment from '@/lib/db/models/Appointment';
import Barber from '@/lib/db/models/Barber';
import Service from '@/lib/db/models/Service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const barberId = searchParams.get('barberId');
    const date = searchParams.get('date');
    const serviceId = searchParams.get('serviceId');

    if (!barberId || !date || !serviceId) {
      return NextResponse.json(
        { error: 'barberId, date e serviceId são obrigatórios' },
        { status: 400 }
      );
    }

    await connectDB();

    // Buscar barbeiro e horários de trabalho
    const barber = await Barber.findById(barberId);
    if (!barber) {
      return NextResponse.json(
        { error: 'Barbeiro não encontrado' },
        { status: 404 }
      );
    }

    // Buscar serviço para saber a duração
    const service = await Service.findById(serviceId);
    if (!service) {
      return NextResponse.json(
        { error: 'Serviço não encontrado' },
        { status: 404 }
      );
    }

    const appointmentDate = new Date(date);
    const dayOfWeek = appointmentDate.getDay();

    // Encontrar horário de trabalho do dia
    const workingHour = barber.workingHours.find(
      (wh) => wh.dayOfWeek === dayOfWeek && wh.isActive
    );

    if (!workingHour) {
      return NextResponse.json({
        availableSlots: [],
        message: 'Barbeiro não trabalha neste dia',
      });
    }

    // Buscar agendamentos existentes do dia
    const existingAppointments = await Appointment.find({
      barberId,
      date: appointmentDate,
      status: { $nin: ['cancelado', 'nao_compareceu'] },
    }).sort({ startTime: 1 });

    // Gerar slots disponíveis
    const slots: string[] = [];
    const [startHour, startMinute] = workingHour.startTime.split(':').map(Number);
    const [endHour, endMinute] = workingHour.endTime.split(':').map(Number);

    let currentMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;
    const serviceDuration = service.duration;

    while (currentMinutes + serviceDuration <= endMinutes) {
      const hours = Math.floor(currentMinutes / 60);
      const minutes = currentMinutes % 60;
      const timeSlot = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

      // Verificar se o slot está disponível
      const slotEndMinutes = currentMinutes + serviceDuration;
      const slotEndHours = Math.floor(slotEndMinutes / 60);
      const slotEndMins = slotEndMinutes % 60;
      const slotEndTime = `${String(slotEndHours).padStart(2, '0')}:${String(slotEndMins).padStart(2, '0')}`;

      const hasConflict = existingAppointments.some((apt) => {
        return (
          (timeSlot >= apt.startTime && timeSlot < apt.endTime) ||
          (slotEndTime > apt.startTime && slotEndTime <= apt.endTime) ||
          (timeSlot <= apt.startTime && slotEndTime >= apt.endTime)
        );
      });

      if (!hasConflict) {
        slots.push(timeSlot);
      }

      currentMinutes += 30; // Incremento de 30 minutos
    }

    return NextResponse.json({
      availableSlots: slots,
      workingHours: {
        start: workingHour.startTime,
        end: workingHour.endTime,
      },
    });
  } catch (error: any) {
    console.error('Erro ao buscar horários disponíveis:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
