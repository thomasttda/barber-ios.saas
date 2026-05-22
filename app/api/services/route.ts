import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Service from '@/lib/db/models/Service';
import { withAuth } from '@/lib/auth/middleware';

async function adminHandler(req: Request, context: any, user: any) {
  try {
    await connectDB();

    if (req.method === 'POST') {
      const { name, description, duration, price } = await req.json();

      if (!name || !duration || price === undefined) {
        return NextResponse.json(
          { error: 'Nome, duração e preço são obrigatórios' },
          { status: 400 }
        );
      }

      const service = await Service.create({
        name,
        description,
        duration,
        price,
      });

      return NextResponse.json(
        { message: 'Serviço criado com sucesso', service },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { error: 'Método não permitido' },
      { status: 405 }
    );
  } catch (error: any) {
    console.error('Erro na API de serviços:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const isActive = searchParams.get('isActive');

    const query: any = {};
    if (isActive !== null) {
      query.isActive = isActive === 'true';
    }

    const services = await Service.find(query).sort({ name: 1 });

    return NextResponse.json({ services });
  } catch (error: any) {
    console.error('Erro ao buscar serviços:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export const POST = withAuth(adminHandler, ['admin']);
