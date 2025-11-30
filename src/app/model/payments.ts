export interface CreateIntentRequest {
  reservationId: number;
  amountMinor: number; // cents
  currency: string;    // 'MAD'
}

export interface CreateIntentResponse {
  intentId: number;
  checkoutUrl: string;
}

export type PaymentStatus = 'CREATED' | 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'CANCELED';

export interface StatusResponse {
  reservationId: number;
  intentId: number;
  status: PaymentStatus;
}

export interface RefundRequest {
  intentId: number;
  amountMinor: number;
}

export interface RefundResponse {
  providerRefundId: string;
  status: PaymentStatus;
}

export interface TransactionDto {
  createdAt: string;
  type: 'payment' | 'refund';
  status: PaymentStatus;
  providerTxnId: string;
  rawPayload: any;
}
