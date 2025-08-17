import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { Observable } from 'rxjs';
import { StatutReservation, ReservationListItem, ReservationResponse, ReservationRequest } from '../model/reservation.model';
import { Page } from './prestation-categorie.service';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly baseUrl = `${environment.apiUrl}/reservations`;

  constructor(private http: HttpClient) {}

  listMine(
    page = 0,
    size = 10,
    sort = 'dateReservation,desc',
    fromDate?: string,
    toDate?: string,
    statut?: StatutReservation
  ): Observable<Page<ReservationListItem>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    if (statut) params = params.set('statut', statut);

    return this.http.get<Page<ReservationListItem>>(`${this.baseUrl}/mine`, { params });
  }

  getOne(id: number): Observable<ReservationResponse> {
    return this.http.get<ReservationResponse>(`${this.baseUrl}/${id}`);
  }

  create(body: ReservationRequest): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(this.baseUrl, body);
  }

  update(id: number, body: ReservationRequest): Observable<ReservationResponse> {
    return this.http.put<ReservationResponse>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
