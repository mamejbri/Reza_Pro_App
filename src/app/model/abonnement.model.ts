export type SubscriptionStatus = 'ACTIVE' | 'CANCELED' | 'EXPIRED' | 'TRIAL';
export type BillingCycle = 'MENSUEL' | 'ANNUEL';
export type PaymentStatus = 'PAID' | 'UNPAID' | 'PENDING';

export interface Abonnement {
  id: number;

  planCode: string;
  planName: string;

  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  paymentStatus: PaymentStatus;

  autoRenew: boolean;

  startDate: string;
  endDate: string;

  priceMonthly: number;
  priceAnnual: number;

  expired: boolean;
  daysLeft: number;

  etablissementId: number;
  etablissementName: string;
}
