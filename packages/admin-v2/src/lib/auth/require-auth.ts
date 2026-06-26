import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

// Use inside route handlers that aren't covered by middleware.ts (e.g. nested
// under /api/widgets/[id] where the sibling GET/chat routes must stay public).
export async function requireAuth(req: NextRequest): Promise<NextResponse | null> {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return null;
}
