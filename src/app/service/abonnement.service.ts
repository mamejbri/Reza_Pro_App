import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Abonnement } from '../model/abonnement.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AbonnementService {
  private readonly baseUrl = `${environment.apiUrl}/abonnements`;

  constructor(private http: HttpClient) {}

  getHistory(page = 0, size = 10): Observable<{ content: Abonnement[]; totalElements: number }> {
    return this.http.get<{ content: Abonnement[]; totalElements: number }>(
      `${this.baseUrl}/me/history?page=${page}&size=${size}`
    );
  }

  getCurrent(): Observable<Abonnement> {
    return this.http.get<Abonnement>(`${this.baseUrl}/current`);
  }

  toggleAutoRenew(value: boolean): Observable<Abonnement> {
    return this.http.patch<Abonnement>(`${this.baseUrl}/auto-renew?value=${value}`, {});
  }
}
