export type Confidence = 'high' | 'low';

export interface IntakePlan {
  readonly planId: string;
  readonly months: number;
  readonly price: number;
  readonly branchDistrict: string;
}

export interface OfferSuggestion {
  readonly title: string;
  readonly months: number | null;
  readonly branch: string | null;
  readonly price: number;
  readonly postedWasPrice: number | null;
  readonly startsAt: string;
  readonly endsAt: string | null;
  readonly planId: string | null;
  readonly planIds: readonly string[];
  readonly issue: string | null;
  readonly evidence: string;
  readonly confidence: Confidence;
}

export interface CouponSuggestion {
  readonly code: string;
  readonly kind: 'PERCENT' | 'AMOUNT';
  readonly value: number;
  readonly startsAt: string;
  readonly endsAt: string | null;
  readonly issue: string | null;
  readonly evidence: string;
  readonly confidence: Confidence;
}

export type OfferSource =
  'instagram' | 'snapchat' | 'tiktok' | 'x' | 'website' | 'screenshot' | 'text';

export interface IntakeResult {
  readonly gymId: string;
  readonly gymName: string;
  readonly source: OfferSource;
  readonly plans: readonly IntakePlan[];
  readonly offers: readonly OfferSuggestion[];
  readonly coupons: readonly CouponSuggestion[];
  readonly notes: string | null;
}
