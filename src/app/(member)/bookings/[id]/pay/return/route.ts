import { type NextRequest, NextResponse } from 'next/server';
import { confirmHostedPayment } from '@/features/member/api/member-actions';
import { publicOrigin } from '@/lib/public-origin';

/**
 * Moyasar sends the member back here with ?id=<payment>&status=…&message=….
 * The API reads the payment from Moyasar (never trusting the query) and issues the booking.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id: bookingId } = await params;
  const query = request.nextUrl.searchParams;
  const paymentId = query.get('id');
  const base = `/bookings/${encodeURIComponent(bookingId)}`;
  const origin = publicOrigin(request);

  if (paymentId !== null && paymentId !== '') {
    const result = await confirmHostedPayment(bookingId, paymentId);
    if (result.ok) return NextResponse.redirect(new URL(base, origin), 303);
    const failed = new URL(`${base}/pay/failed`, origin);
    failed.searchParams.set('code', result.code);
    // Moyasar's own message only explains an unpaid payment ("APPROVED" would mislead here).
    const message = query.get('message');
    if (message && query.get('status') !== 'paid') {
      failed.searchParams.set('message', message.slice(0, 200));
    }
    return NextResponse.redirect(failed, 303);
  }
  return NextResponse.redirect(new URL(`${base}/pay/failed`, origin), 303);
}
