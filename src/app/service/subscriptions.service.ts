import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type BillingCycle = 'MENSUEL' | 'ANNUEL';
export type SubscriptionPlanCode = 'ESSENTIEL' | 'PRO';
export type BusinessType = 'RESTAURANT' | 'SPA' | 'ACTIVITY';
export type StatutJuridique = 'SOCIETE' | 'AUTO_ENTREPRENEUR';
export type Lieu = 'ETABLISSEMENT' | 'DOMICILE';

export interface RegistrationEtablissementRequest {
  nom: string;
  nomResponsable: string;
  prenomResponsable: string;
  email: string;
  password: string;
  phoneNumber: string;
  ice: string;
  address: string;
  role: string;
  businessType: BusinessType;
  selectedPlan: SubscriptionPlanCode;
  billingCycle: BillingCycle;
  statutJuridique: StatutJuridique;
  lieu: Lieu;
}

export interface PublicCheckoutResponse {
  etablissementId: number;
  abonnementId: number;
  intentId: number;
  checkoutUrl: string;
  fields?: Record<string, string>;
}
export interface RenewalCheckoutRequest {
  selectedPlan: SubscriptionPlanCode;
  billingCycle: BillingCycle;
}
export interface CheckoutResponse {
  checkoutUrl: string;
  intentId?: number;
  fields?: Record<string, string>;
  providerIntentId?: string;
}

export interface FinalizeReturnRequest {
  intentId: number;
  chargeId?: string;
  success?: boolean;
  processorStatus?: string;
  transactionId?: string;
}

@Injectable({ providedIn: 'root' })
export class SubscriptionsService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  startCheckout(payload: RegistrationEtablissementRequest): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.base}/subscriptions/checkout`, payload);
  }

  getIntentStatus(intentId: number | string) {
    return this.http.get<{ status: 'PENDING'|'SUCCEEDED'|'FAILED'|'CANCELED' }>(
      `${this.base}/payments/intents/${intentId}/status`
    );
  }

  /**
   * Call your return handler.
   * You said you mounted it at:  payments/payments/return
   * So the full URL becomes:     ${base}/payments/payments/return
   */
 finalizeReturn(body: { intentId: number|string; result: 'SUCCEEDED'|'FAILED'|'CANCELED'|'PENDING'; providerTxnId?: string; raw?: string }) {
  return this.http.post<void>(`${this.base}/payments/return`, body);
}


 startRenewalCheckout(payload: RenewalCheckoutRequest): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.base}/subscriptions/renew/checkout`, payload);
  }
  
}
