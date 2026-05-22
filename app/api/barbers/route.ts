import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Barber from '@/lib/db/models/Barber';

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const isActive = searchParams.get('isActive');

    const query: any = {};
    if (isActive !== null) {
      query.isActive = isActive === 'true';
    }

    const barbers = await Barber.find(query)
      .populate('userId', 'name email image')
      .sort({ rating: -1 });

    return NextResponse.json({ barbers });
  } catch (error: any) {
    console.error('Erro ao buscar barbeiros:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
