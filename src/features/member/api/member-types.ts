/** Response shapes of the member-facing wazn-api endpoints. */

export type Gender = 'WOMEN' | 'MEN' | 'MIXED';
export type PlanMonths = 1 | 3 | 6 | 12;

export interface OfferView {
  readonly id: string;
  readonly title: string;
  readonly price: number;
  readonly wasPrice: number;
  readonly endsAt: string;
}

export interface PlanView {
  readonly id: string;
  readonly months: PlanMonths;
  readonly price: number;
  readonly effectivePrice: number;
  readonly monthlyPrice: number;
  readonly renewalPrice: number;
  readonly joiningFee: number;
  readonly freezeDays: number;
  readonly refundDays: number;
  readonly twelveMonthCost: number;
  readonly verifiedAt: string;
  readonly verifiedDaysAgo: number;
  readonly isPriceStale: boolean;
  /** Public page the price was read from; null when the gym gave it. */
  readonly sourceUrl: string | null;
  /** False: only the price is known (fees and terms unconfirmed). */
  readonly termsKnown: boolean;
  readonly offer: OfferView | null;
}

export interface CatalogGym {
  readonly id: string;
  readonly nameEn: string;
  readonly nameAr: string;
  readonly status: 'DRAFT' | 'LISTED' | 'PARTNER';
  /** The gym's own colour; the avatar colour is used when it has none. */
  readonly brandColor?: string | null;
}

export interface BranchSummary {
  readonly id: string;
  readonly gym: CatalogGym;
  readonly district: string;
  readonly city: string;
  readonly gender: Gender;
  readonly lat: number;
  readonly lng: number;
  readonly photo: string | null;
  /** Real photos exist on Google Maps: /gym-cover/:gymId works. */
  readonly placeLinked: boolean;
  readonly distanceMeters: number | null;
  readonly bookable: boolean;
  readonly hasOffer: boolean;
  readonly featuredPlan: PlanView | null;
}

export interface BranchDetail extends Omit<BranchSummary, 'featuredPlan' | 'photo'> {
  readonly photos: readonly string[];
  readonly plans: readonly PlanView[];
}

export interface GymProfile {
  readonly id: string;
  readonly nameEn: string;
  readonly nameAr: string;
  readonly status: CatalogGym['status'];
  readonly brandColor: string | null;
  readonly logoUrl: string | null;
  readonly coverUrl: string | null;
  readonly bioEn: string | null;
  readonly bioAr: string | null;
  readonly instagram: string | null;
  readonly website: string | null;
  readonly followerCount: number;
  readonly postCount: number;
  readonly branches: readonly {
    readonly id: string;
    readonly district: string;
    readonly gender: Gender;
    readonly placeId: string | null;
    readonly address: string | null;
  }[];
}

/** A licensed Google Maps photo; its attribution must be shown with it. */
export interface GymPhoto {
  readonly url: string;
  readonly attribution: string;
  readonly attributionUrl: string | null;
}

export interface GymPost {
  readonly id: string;
  readonly type: 'REEL' | 'PHOTO';
  readonly mediaUrl: string;
  readonly thumbnailUrl: string | null;
  readonly captionEn: string | null;
  readonly captionAr: string | null;
  readonly views: number;
  readonly publishedAt: string;
}

export type BookingStatus = 'PENDING_PAYMENT' | 'ISSUED' | 'CONFIRMED' | 'EXPIRED' | 'CANCELLED';
export type PaymentMethod = 'MADA' | 'APPLE_PAY' | 'CARD';

export interface MemberBooking {
  readonly id: string;
  readonly code: string;
  readonly qrPayload: string;
  readonly status: BookingStatus;
  readonly lockedPrice: number;
  readonly joiningFee: number;
  readonly discount: number;
  readonly couponCode: string | null;
  readonly totalAmount: number;
  readonly offerApplied: boolean;
  readonly planId: string;
  readonly planMonths: number;
  readonly expiresAt: string;
  readonly createdAt: string;
  readonly confirmedAt: string | null;
  readonly paidAt: string | null;
  readonly paymentMethod: PaymentMethod | null;
  readonly refundedAt: string | null;
  readonly place: {
    readonly gymId: string;
    readonly gymNameEn: string;
    readonly gymNameAr: string;
    readonly branchId: string;
    readonly district: string;
  };
}

export interface Me {
  readonly id: string;
  readonly email: string | null;
  readonly name: string | null;
  readonly phone: string | null;
  readonly role: 'MEMBER' | 'GYM_STAFF' | 'ADMIN';
}
