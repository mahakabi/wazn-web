export type DiscoveryKind = 'NEW_GYM' | 'OFFER' | 'PRICE' | 'COUPON';
export type DiscoveryStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Discovery {
  readonly id: string;
  readonly kind: DiscoveryKind;
  readonly status: DiscoveryStatus;
  readonly gymId: string | null;
  readonly planId: string | null;
  readonly gymName: string;
  readonly gymNameAr: string | null;
  readonly city: string;
  readonly district: string | null;
  readonly gender: 'WOMEN' | 'MEN' | 'MIXED' | null;
  readonly website: string | null;
  readonly months: number | null;
  readonly price: number | null;
  readonly wasPrice: number | null;
  readonly title: string | null;
  readonly code: string | null;
  readonly couponKind: 'PERCENT' | 'AMOUNT' | null;
  readonly couponValue: number | null;
  readonly startsOn: string | null;
  readonly endsOn: string | null;
  readonly sourceUrl: string;
  readonly evidence: string;
  readonly confidence: 'high' | 'low';
  readonly issue: string | null;
  readonly planPrice: number | null;
  readonly createdAt: string;
  readonly reviewedAt: string | null;
  readonly resultId: string | null;
}

export interface DiscoveryRun {
  readonly id: string;
  readonly trigger: 'SCHEDULE' | 'MANUAL';
  readonly startedAt: string;
  readonly finishedAt: string | null;
  readonly searches: number;
  readonly found: number;
  readonly added: number;
  readonly error: string | null;
}

export type LiveEvent = { readonly at: string } & (
  | { readonly type: 'city'; readonly city: string }
  | { readonly type: 'note'; readonly text: string }
  | { readonly type: 'search'; readonly query: string }
  | {
      readonly type: 'pages';
      readonly pages: readonly { readonly title: string; readonly url: string }[];
    }
  | {
      readonly type: 'found';
      readonly kind: DiscoveryKind;
      readonly gymName: string;
      readonly detail: string;
    }
  | { readonly type: 'skipped'; readonly count: number }
  | { readonly type: 'error'; readonly text: string }
  | {
      readonly type: 'done';
      readonly searches: number;
      readonly found: number;
      readonly added: number;
    }
);

export interface RunLog {
  readonly finished: boolean;
  readonly total: number;
  readonly events: readonly LiveEvent[];
}
