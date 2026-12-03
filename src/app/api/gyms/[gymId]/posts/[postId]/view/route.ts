import { NextResponse } from 'next/server';
import { env } from '@/lib/env';

/** Counts a post view (opened photo or played reel) for the gym's portal stats. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ gymId: string; postId: string }> },
): Promise<NextResponse> {
  const { gymId, postId } = await params;
  const forwarded = request.headers.get('x-forwarded-for');
  await fetch(
    `${env.API_URL}/v1/gyms/${encodeURIComponent(gymId)}/posts/${encodeURIComponent(postId)}/views`,
    { method: 'POST', headers: forwarded ? { 'x-forwarded-for': forwarded } : {} },
  ).catch(() => undefined);
  return new NextResponse(null, { status: 204 });
}
