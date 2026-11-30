import { NextResponse } from 'next/server';
import { env } from '@/lib/env';

/** Counts a gym page view for the gym's portal stats (the API throttles per visitor). */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ gymId: string }> },
): Promise<NextResponse> {
  const { gymId } = await params;
  const forwarded = request.headers.get('x-forwarded-for');
  await fetch(`${env.API_URL}/v1/gyms/${encodeURIComponent(gymId)}/views`, {
    method: 'POST',
    headers: forwarded ? { 'x-forwarded-for': forwarded } : {},
  }).catch(() => undefined);
  return new NextResponse(null, { status: 204 });
}
