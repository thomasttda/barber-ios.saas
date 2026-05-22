import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Appointment from '@/lib/db/models/Appointment';
import Payment from '@/lib/db/models/Payment';
import User from '@/lib/db/models/User';
import Barber from '@/lib/db/models/Barber';
import { withAuth } from '@/lib/auth/middleware';

async function handler(req: Request, context: any, user: any) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const dateFilter: any = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    // Estatísticas gerais
    const totalClients = await User.countDocuments({ role: 'cliente' });
    const totalBarbers = await Barber.countDocuments({ isActive: true });
    const totalAppointments = await Appointment.countDocuments(
      Object.keys(dateFilter).length > 0 ? { date: dateFilter } : {}
    );

    // Agendamentos por status
    const appointmentsByStatus = await Appointment.aggregate([
      ...(Object.keys(dateFilter).length > 0 ? [{ $match: { date: dateFilter } }] : []),
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Receita total
    const revenueData = await Payment.aggregate([
      { $match: { status: 'pago', ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {}) } },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const totalRevenue = revenueData[0]?.total || 0;

    // Receita por método de pagamento
    const revenueByMethod = await Payment.aggregate([
      { $match: { status: 'pago', ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {}) } },
      {
        $group: {
          _id: '$method',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Receita diária (últimos 30 dias)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyRevenue = await Payment.aggregate([
      {
        $match: {
          status: 'pago',
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Top barbeiros por agendamentos
    const topBarbers = await Appointment.aggregate([
      {
        $match: {
          status: 'concluido',
          ...(Object.keys(dateFilter).length > 0 ? { date: dateFilter } : {})
        }
      },
      {
        $group: {
          _id: '$barberId',
          totalAppointments: { $sum: 1 }
        }
      },
      { $sort: { totalAppointments: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'barbers',
          localField: '_id',
          foreignField: '_id',
          as: 'barberData'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'barberData.userId',
          foreignField: '_id',
          as: 'userData'
        }
      }
    ]);

    // Agendamentos recentes
    const recentAppointments = await Appointment.find()
      .populate('clientId', 'name email')
      .populate('barberId')
      .populate('serviceId', 'name price')
      .sort({ createdAt: -1 })
      .limit(10);

    return NextResponse.json({
      stats: {
        totalClients,
        totalBarbers,
        totalAppointments,
        totalRevenue
      },
      appointmentsByStatus,
      revenueByMethod,
      dailyRevenue,
      topBarbers,
      recentAppointments
    });
  } catch (error: any) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler, ['admin']);
