import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import PushSubscription from '@/lib/db/models/PushSubscription';
import { withAuth } from '@/lib/auth/middleware';

async function handler(req: Request, context: any, user: any) {
  try {
    await connectDB();

    if (req.method === 'POST') {
      const { endpoint, keys } = await req.json();

      if (!endpoint || !keys?.p256dh || !keys?.auth) {
        return NextResponse.json(
          { error: 'Dados de subscription inválidos' },
          { status: 400 }
        );
      }

      // Verificar se já existe
      const existing = await PushSubscription.findOne({
        userId: user.id,
        endpoint
      });

      if (existing) {
        existing.keys = keys;
        existing.isActive = true;
        await existing.save();

        return NextResponse.json({
          message: 'Subscription atualizada',
          subscription: existing
        });
      }

      // Criar nova
      const subscription = await PushSubscription.create({
        userId: user.id,
        endpoint,
        keys
      });

      return NextResponse.json(
        {
          message: 'Subscription criada com sucesso',
          subscription
        },
        { status: 201 }
      );
    }

    if (req.method === 'DELETE') {
      const { endpoint } = await req.json();

      await PushSubscription.findOneAndUpdate(
        { userId: user.id, endpoint },
        { isActive: false }
      );

      return NextResponse.json({
        message: 'Subscription desativada'
      });
    }

    return NextResponse.json(
      { error: 'Método não permitido' },
      { status: 405 }
    );
  } catch (error: any) {
    console.error('Erro na API de push subscription:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
export const DELETE = withAuth(handler);
