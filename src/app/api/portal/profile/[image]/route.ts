import { NextResponse } from 'next/server';
import { forwardUpload } from '@/features/portal/lib/forward-upload';

const IMAGES = new Set(['cover', 'logo']);

export async function POST(request: Request, context: { params: Promise<{ image: string }> }) {
  const { image } = await context.params;
  if (!IMAGES.has(image)) return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });
  return forwardUpload(request, `/v1/gym/profile/${image}`);
}
