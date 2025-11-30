import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, switchMap, takeWhile, timer } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateIntentRequest, CreateIntentResponse, StatusResponse, TransactionDto, RefundRequest, RefundResponse } from '../model/payments';


@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private base = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  createIntent(payload: CreateIntentRequest, idemKey?: string): Observable<CreateIntentResponse> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    if (idemKey) headers = headers.set('Idempotency-Key', idemKey);
    return this.http.post<CreateIntentResponse>(`${this.base}/intents`, payload, { headers });
  }

  getStatus(intentId: number): Observable<StatusResponse> {
    return this.http.get<StatusResponse>(`${this.base}/intents/${intentId}/status`);
  }

  pollStatus(intentId: number, maxTries = 30, intervalMs = 2000): Observable<StatusResponse> {
    let tries = 0;
    return timer(0, intervalMs).pipe(
      switchMap(() => {
        tries++;
        return this.getStatus(intentId);
      }),
      takeWhile(res => {
        const done = ['SUCCEEDED', 'FAILED', 'CANCELED'].includes(res.status);
        return !done && tries < maxTries;
      }, true)
    );
  }

  listTransactions(reservationId: number): Observable<TransactionDto[]> {
    return this.http.get<TransactionDto[]>(`${this.base}/reservations/${reservationId}/transactions`);
  }

  refund(payload: RefundRequest): Observable<RefundResponse> {
    return this.http.post<RefundResponse>(`${this.base}/refunds`, payload);
  }
}
