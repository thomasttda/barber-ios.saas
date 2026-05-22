import { getServerSession } from 'next-auth';
import { authOptions } from './auth.config';
import { NextResponse } from 'next/server';

export async function requireAuth(allowedRoles?: string[]) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return {
      error: 'Não autorizado',
      status: 401,
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return {
      error: 'Acesso negado',
      status: 403,
    };
  }

  return {
    session,
    user: session.user,
  };
}

export function withAuth(
  handler: Function,
  allowedRoles?: string[]
) {
  return async (req: Request, context?: any) => {
    const authResult = await requireAuth(allowedRoles);

    if ('error' in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    return handler(req, context, authResult.user);
  };
}
