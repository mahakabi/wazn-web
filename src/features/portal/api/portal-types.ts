/** Response shapes of the gym portal endpoints (wazn-api `/v1/gym/*`). */

export type StaffRole = 'OWNER' | 'BRANCH_MANAGER' | 'FRONT_DESK';

export type PortalPermission =
  | 'VIEW_OVERVIEW'
  | 'VIEW_BOOKINGS'
  | 'MANAGE_PROFILE'
  | 'MANAGE_POSTS'
  | 'CHECK_IN'
  | 'MANAGE_PRICING'
  | 'MANAGE_COUPONS'
  | 'VIEW_PAYOUTS'
  | 'MANAGE_STAFF';

export type BookingStatus = 'PENDING_PAYMENT' | 'ISSUED' | 'CONFIRMED' | 'EXPIRED' | 'CANCELLED';

export const BOOKING_FILTERS: readonly BookingStatus[] = [
  'ISSUED',
  'CONFIRMED',
  'EXPIRED',
  'CANCELLED',
];

export interface PortalContext {
  readonly access: {
    readonly staffId: string;
    readonly role: StaffRole;
    readonly gymId: string;
    readonly gymNameEn: string;
    readonly gymNameAr: string;
    readonly branchId: string | null;
    readonly branchDistrict: string | null;
  };
  readonly permissions: readonly PortalPermission[];
}

export interface DailyPoint {
  readonly day: string;
  readonly profileViews: number;
  readonly postViews: number;
  readonly bookings: number;
}

export interface PortalBooking {
  readonly id: string;
  readonly code: string;
  readonly status: BookingStatus;
  readonly planMonths: number;
  readonly totalAmount: number;
  readonly branchDistrict: string;
  readonly memberFirstName: string | null;
  readonly memberMaskedPhone: string | null;
  readonly createdAt: string;
  readonly paidAt: string | null;
  readonly confirmedAt: string | null;
  readonly expiresAt: string;
}

export interface PortalOverview {
  readonly periodDays: number;
  readonly followers: number;
  readonly newFollowers: number;
  readonly profileViews: number;
  readonly postViews: number;
  readonly bookings: number;
  readonly checkIns: number;
  readonly conversionRate: number | null;
  readonly sales: number;
  readonly commission: string;
  readonly payout: string;
  readonly daily: readonly DailyPoint[];
  readonly topPosts: readonly {
    readonly id: string;
    readonly type: 'REEL' | 'PHOTO';
    readonly previewUrl: string;
    readonly captionEn: string | null;
    readonly views: number;
  }[];
  readonly recentBookings: readonly PortalBooking[];
}

export interface PortalProfile {
  readonly gymId: string;
  readonly nameEn: string;
  readonly nameAr: string;
  readonly brandColor: string | null;
  readonly logoUrl: string | null;
  readonly coverUrl: string | null;
  readonly bioEn: string | null;
  readonly bioAr: string | null;
  readonly instagram: string | null;
}

export interface GymPost {
  readonly id: string;
  readonly gymId: string;
  readonly type: 'REEL' | 'PHOTO';
  readonly mediaUrl: string;
  readonly thumbnailUrl: string | null;
  readonly captionEn: string | null;
  readonly captionAr: string | null;
  readonly views: number;
  readonly publishedAt: string;
}

/** What the front desk sees after verifying a code (`StaffBookingDto`). */
export interface DeskBooking {
  readonly id: string;
  readonly code: string;
  readonly status: BookingStatus;
  readonly lockedPrice: number;
  readonly paidAmount: number | null;
  readonly planMonths: number;
  readonly expiresAt: string;
  readonly memberFirstName: string | null;
  readonly memberMaskedPhone: string | null;
  readonly place: { readonly district: string };
}

export type OfferStatus = 'PENDING_REVIEW' | 'SCHEDULED' | 'LIVE' | 'ENDED' | 'REJECTED';

export interface PortalOffer {
  readonly id: string;
  readonly planId: string;
  readonly title: string;
  readonly price: number;
  readonly wasPrice: number;
  readonly percentOff: number;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly status: OfferStatus;
  readonly createdAt: string;
}

export interface PortalPlan {
  readonly id: string;
  readonly months: number;
  readonly price: number;
  readonly renewalPrice: number;
  readonly joiningFee: number;
  readonly freezeDays: number;
  readonly refundDays: number;
  readonly verifiedAt: string;
  readonly stale: boolean;
  readonly offers: readonly PortalOffer[];
}

export interface PortalBranchPricing {
  readonly branchId: string;
  readonly district: string;
  readonly city: string;
  readonly gender: string;
  readonly plans: readonly PortalPlan[];
}

export type CouponStatus = 'ACTIVE' | 'SCHEDULED' | 'EXPIRED' | 'EXHAUSTED' | 'PAUSED';

export interface PortalCoupon {
  readonly id: string;
  readonly code: string;
  readonly kind: 'PERCENT' | 'AMOUNT';
  readonly value: number;
  readonly maxRedemptions: number | null;
  readonly redemptions: number;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly active: boolean;
  readonly status: CouponStatus;
  readonly discountGiven: number;
  readonly createdAt: string;
}

export interface StatementTotals {
  readonly bookingCount: number;
  readonly sales: string;
  readonly commission: string;
  readonly payout: string;
}

export type InvoiceStatus = 'DUE' | 'PAID' | 'OVERDUE';

export interface PortalInvoice extends StatementTotals {
  readonly id: string;
  readonly period: string;
  readonly status: InvoiceStatus;
  readonly dueAt: string;
  readonly paidAt: string | null;
  readonly paymentRef: string | null;
}

export interface PortalPayouts {
  readonly current: StatementTotals & { readonly period: string; readonly dueAt: string };
  readonly invoices: readonly PortalInvoice[];
}

export interface InvoiceLine {
  readonly bookingId: string;
  readonly code: string;
  readonly branchDistrict: string;
  readonly planMonths: number;
  readonly confirmedAt: string;
  readonly paid: number;
  readonly discount: number;
  readonly commission: string;
}

export interface PortalInvoiceDetail extends PortalInvoice {
  readonly lines: readonly InvoiceLine[];
}

export interface PortalStaffMember {
  readonly id: string;
  readonly userId: string;
  readonly name: string | null;
  readonly email: string | null;
  readonly role: StaffRole;
  readonly branchId: string | null;
  readonly branchDistrict: string | null;
  readonly createdAt: string;
  readonly isYou: boolean;
}
