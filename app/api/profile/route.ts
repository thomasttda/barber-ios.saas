import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import User from '@/lib/db/models/User';
import Barber from '@/lib/db/models/Barber';
import Appointment from '@/lib/db/models/Appointment';
import { withAuth } from '@/lib/auth/middleware';

async function handler(req: Request, context: any, user: any) {
  try {
    await connectDB();

    const userProfile = await User.findById(user.id).select('-password');

    if (!userProfile) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      );
    }

    let additionalData = {};

    // Se for barbeiro, buscar dados adicionais
    if (userProfile.role === 'barbeiro') {
      const barberData = await Barber.findOne({ userId: user.id });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const appointmentsToday = await Appointment.countDocuments({
        barberId: barberData?._id,
        date: today,
        status: { $nin: ['cancelado', 'nao_compareceu'] }
      });

      const upcomingAppointments = await Appointment.find({
        barberId: barberData?._id,
        date: { $gte: today },
        status: { $nin: ['cancelado', 'concluido', 'nao_compareceu'] }
      })
        .populate('clientId', 'name phone')
        .populate('serviceId', 'name duration price')
        .sort({ date: 1, startTime: 1 })
        .limit(5);

      additionalData = {
        barberProfile: barberData,
        stats: {
          appointmentsToday,
          upcomingCount: upcomingAppointments.length
        },
        upcomingAppointments
      };
    }

    // Se for cliente, buscar histórico
    if (userProfile.role === 'cliente') {
      const appointmentHistory = await Appointment.find({
        clientId: user.id
      })
        .populate('barberId')
        .populate('serviceId', 'name duration price')
        .sort({ date: -1 })
        .limit(10);

      const upcomingAppointments = await Appointment.find({
        clientId: user.id,
        date: { $gte: new Date() },
        status: { $nin: ['cancelado', 'concluido', 'nao_compareceu'] }
      })
        .populate('barberId')
        .populate('serviceId', 'name duration price')
        .sort({ date: 1, startTime: 1 });

      additionalData = {
        appointmentHistory,
        upcomingAppointments
      };
    }

    return NextResponse.json({
      user: userProfile,
      ...additionalData
    });
  } catch (error: any) {
    console.error('Erro ao buscar perfil:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
