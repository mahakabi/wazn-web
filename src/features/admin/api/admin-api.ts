import 'server-only';
import { type Discovery, type DiscoveryRun } from './discovery-types';
import { cache } from 'react';
import { serverApi } from '@/lib/api/server-api';
import {
  type AdminBooking,
  type AdminGym,
  type AdminInvoice,
  type AdminOffer,
  type AdminOverview,
  type AdminPartnerRequest,
  type AdminReport,
  type AdminSettings,
  type AdminStalePlan,
} from './admin-types';

const query = (params: Record<string, string | null | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== '') search.set(key, value);
  }
  const text = search.toString();
  return text === '' ? '' : `?${text}`;
};

export const getMe = cache(() =>
  serverApi<{ id: string; email: string | null; name: string | null; role: string }>('/v1/me'),
);

export const getAdminOverview = () => serverApi<AdminOverview>('/v1/admin/overview');

export const getPartnerRequests = (status: string | null) =>
  serverApi<AdminPartnerRequest[]>(`/v1/admin/partner-requests${query({ status })}`);

export const getAdminGyms = () => serverApi<AdminGym[]>('/v1/admin/gyms');

export const getStalePlans = () => serverApi<AdminStalePlan[]>('/v1/admin/plans/stale');

export const getAdminOffers = (status: string | null) =>
  serverApi<AdminOffer[]>(`/v1/admin/offers${query({ status })}`);

export const getAdminBookings = (status: string | null, gymId: string | null) =>
  serverApi<AdminBooking[]>(`/v1/admin/bookings${query({ status, gymId })}`);

export const getAdminInvoices = (period: string | null) =>
  serverApi<AdminInvoice[]>(`/v1/admin/invoices${query({ period })}`);

export const getAdminReports = (resolved: boolean) =>
  serverApi<AdminReport[]>(`/v1/admin/reports${query({ resolved: String(resolved) })}`);

export const getAdminSettings = () => serverApi<AdminSettings>('/v1/admin/settings');

export const getDiscoveries = (status: string) =>
  serverApi<Discovery[]>(`/v1/admin/discoveries?status=${encodeURIComponent(status)}`);

export const getDiscoveryRuns = () =>
  serverApi<{ enabled: boolean; placesEnabled?: boolean; runs: DiscoveryRun[] }>('/v1/admin/discoveries/runs');
