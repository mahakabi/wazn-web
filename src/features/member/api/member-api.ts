import 'server-only';
import { cache } from 'react';
import { serverApi } from '@/lib/api/server-api';
import {
  type GymPhoto,
  type BranchDetail,
  type BranchSummary,
  type GymPost,
  type GymProfile,
  type Me,
  type MemberBooking,
} from './member-types';

export interface ExploreQuery {
  readonly lat: number;
  readonly lng: number;
  readonly radiusKm: number;
  readonly gender: string | null;
  readonly months: string | null;
  readonly hasOffer: boolean;
}

/** Public catalog: no session needed. */
export function getNearby(query: ExploreQuery): Promise<BranchSummary[]> {
  const params = new URLSearchParams({
    lat: String(query.lat),
    lng: String(query.lng),
    radiusKm: String(query.radiusKm),
    limit: '50',
  });
  if (query.gender) params.set('gender', query.gender);
  if (query.months) params.set('months', query.months);
  if (query.hasOffer) params.set('hasOffer', 'true');
  return serverApi<BranchSummary[]>(`/v1/branches/nearby?${params}`, { auth: false });
}

export const getBranch = cache((id: string) =>
  serverApi<BranchDetail>(`/v1/branches/${encodeURIComponent(id)}`, { auth: false }),
);

export const getGym = cache((id: string) =>
  serverApi<GymProfile>(`/v1/gyms/${encodeURIComponent(id)}`, { auth: false }),
);

export const getGymPosts = (id: string) =>
  serverApi<GymPost[]>(`/v1/gyms/${encodeURIComponent(id)}/posts`, { auth: false });

/** Signed-in member. */
export const getGymPhotos = (id: string, branchId: string | null) =>
  serverApi<GymPhoto[]>(
    `/v1/gyms/${encodeURIComponent(id)}/photos${branchId ? `?branch=${encodeURIComponent(branchId)}` : ''}`,
    { auth: false },
  ).catch(() => [] as GymPhoto[]);

export const getMe = cache(() => serverApi<Me>('/v1/me'));

export const getMyBookings = () => serverApi<MemberBooking[]>('/v1/me/bookings');

/** Moyasar keys set on the API → its hosted form; otherwise the built-in test checkout. */
export const getCheckout = () =>
  serverApi<{ provider: 'moyasar'; publishableKey: string } | { provider: 'test' }>(
    '/v1/payments/checkout',
  ).catch((): { provider: 'test' } => ({ provider: 'test' }));

export const getMyBooking = (id: string) =>
  serverApi<MemberBooking>(`/v1/me/bookings/${encodeURIComponent(id)}`);
