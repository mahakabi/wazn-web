/** Response shapes of wazn-api `/v1/admin/*`. */
import {
  type BookingStatus,
  type InvoiceStatus,
  type OfferStatus,
} from '@/features/portal/api/portal-types';

export type GymStatus = 'DRAFT' | 'LISTED' | 'PARTNER';
export type PartnerRequestStatus = 'NEW' | 'CONTACTED' | 'APPROVED' | 'REJECTED';

export interface AdminOverview {
  readonly gyms: { readonly partner: number; readonly listed: number; readonly draft: number };
  readonly newPartnerRequests: number;
  readonly offersToReview: number;
  readonly stalePlans: number;
  readonly openReports: number;
  readonly dueInvoices: number;
  readonly bookings: number;
  readonly checkIns: number;
  readonly gmv: number;
  readonly commission: string;
}

export interface AdminPartnerRequest {
  readonly id: string;
  readonly gymName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly city: string;
  readonly branchCount: number;
  readonly message: string | null;
  readonly status: PartnerRequestStatus;
  readonly gymId: string | null;
  readonly createdAt: string;
}

export interface AdminGym {
  readonly id: string;
  readonly nameEn: string;
  readonly nameAr: string;
  readonly status: GymStatus;
  readonly commissionRate: string | null;
  readonly logoUrl: string | null;
  readonly cities: readonly string[];
  readonly branchCount: number;
  readonly planCount: number;
  readonly stalePlans: number;
  readonly staffCount: number;
  readonly followers: number;
  readonly createdAt: string;
}

export interface AdminStalePlan {
  readonly planId: string;
  readonly gymId: string;
  readonly gymNameEn: string;
  readonly branchDistrict: string;
  readonly city: string;
  readonly months: number;
  readonly price: number;
  readonly verifiedAt: string;
  readonly daysOld: number;
}

export interface AdminOffer {
  readonly id: string;
  readonly gymId: string;
  readonly gymNameEn: string;
  readonly branchDistrict: string;
  readonly planMonths: number;
  readonly planPrice: number;
  readonly title: string;
  readonly price: number;
  readonly wasPrice: number;
  readonly percentOff: number;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly status: OfferStatus;
  readonly source: string | null;
  readonly createdAt: string;
}

export interface AdminBooking {
  readonly id: string;
  readonly code: string;
  readonly status: BookingStatus;
  readonly gymNameEn: string;
  readonly branchDistrict: string;
  readonly planMonths: number;
  readonly lockedPrice: number;
  readonly discount: number;
  readonly totalAmount: number;
  readonly commission: string | null;
  readonly paymentMethod: string | null;
  readonly memberEmail: string | null;
  readonly createdAt: string;
  readonly paidAt: string | null;
  readonly confirmedAt: string | null;
  readonly refundedAt: string | null;
}

export interface AdminInvoice {
  readonly id: string;
  readonly gymId: string;
  readonly gymNameEn: string;
  readonly period: string;
  readonly bookingCount: number;
  readonly sales: string;
  readonly commission: string;
  readonly payout: string;
  readonly status: InvoiceStatus;
  readonly dueAt: string;
  readonly paidAt: string | null;
  readonly paymentRef: string | null;
}

export interface InvoiceRunResult {
  readonly period: string;
  readonly created: number;
  readonly updated: number;
  readonly bookings: number;
}

export interface AdminReport {
  readonly id: string;
  readonly type: 'PRICE_MISMATCH' | 'OUTDATED_PRICE' | 'REVIEW_FLAG';
  readonly details: string;
  readonly gymNameEn: string;
  readonly branchId: string;
  readonly branchDistrict: string;
  readonly reporterEmail: string | null;
  readonly bookingCode: string | null;
  readonly resolved: boolean;
  readonly resolvedAt: string | null;
  readonly createdAt: string;
}

export interface AdminSettings {
  readonly defaultCommissionRate: string;
  readonly codeValidityDays: number;
  readonly priceFreshnessDays: number;
}
