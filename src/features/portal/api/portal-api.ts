import 'server-only';
import { cache } from 'react';
import { serverApi } from '@/lib/api/server-api';
import {
  type BookingStatus,
  type GymPost,
  type PortalBooking,
  type PortalBranchPricing,
  type PortalCoupon,
  type PortalInvoiceDetail,
  type PortalPayouts,
  type PortalStaffMember,
  type PortalContext,
  type PortalOverview,
  type PortalProfile,
} from './portal-types';

/** Once per request: the layout and the page both need it. */
export const getPortalContext = cache(() => serverApi<PortalContext>('/v1/gym/me'));

export const getOverview = () => serverApi<PortalOverview>('/v1/gym/overview');

export const getBookings = (status: BookingStatus | null) =>
  serverApi<PortalBooking[]>(`/v1/gym/bookings${status === null ? '' : `?status=${status}`}`);

export const getProfile = () => serverApi<PortalProfile>('/v1/gym/profile');

export const getPosts = () => serverApi<GymPost[]>('/v1/gym/posts');

export const getPricing = () => serverApi<PortalBranchPricing[]>('/v1/gym/pricing');

export const getCoupons = () => serverApi<PortalCoupon[]>('/v1/gym/coupons');

export const getPayouts = () => serverApi<PortalPayouts>('/v1/gym/payouts');

export const getInvoice = (id: string) =>
  serverApi<PortalInvoiceDetail>(`/v1/gym/payouts/${encodeURIComponent(id)}`);

export const getStaff = () => serverApi<PortalStaffMember[]>('/v1/gym/staff');
