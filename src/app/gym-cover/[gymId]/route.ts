import { type NextRequest, NextResponse } from 'next/server';
import { env } from '@/lib/env';

const CACHE = { 'Cache-Control': 'public, max-age=3600' };

/** A see-through 1×1 image: the card's colour wash and letter show through it. */
const EMPTY = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
  'utf8',
);

/**
 * A gym's first Google Maps photo for list cards. When Google has none (or the key can't serve
 * photos), the card keeps its colour wash instead of showing a broken image.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ gymId: string }> },
): Promise<NextResponse> {
  const { gymId } = await params;
  try {
    const response = await fetch(`${env.API_URL}/v1/gyms/${encodeURIComponent(gymId)}/cover`, {
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    });
    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) {
      return NextResponse.redirect(location, { status: 302, headers: CACHE });
    }
  } catch {
    // API down or slow: fall through to the see-through image.
  }
  return new NextResponse(EMPTY, {
    headers: { ...CACHE, 'Content-Type': 'image/svg+xml' },
  });
}
