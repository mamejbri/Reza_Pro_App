import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  StatutReservation,
  ReservationListItem,
  ReservationResponse,
  ReservationRequest
} from '../model/reservation.model';
import { environment } from '../../environments/environment';

/** ========= Unified paging shape ========= */
export interface Page<T> {
  content: T[];
  number: number;
  totalPages: number;
  totalElements: number;
}

export function normalizePage<T>(raw: any): Page<T> {
  if (raw && Array.isArray(raw.content)) {
    return {
      content: raw.content,
      number: Number(raw.number ?? 0),
      totalPages: Number(raw.totalPages ?? 1),
      totalElements: Number(raw.totalElements ?? raw.content.length ?? 0),
    };
  }
  const arr =
    (Array.isArray(raw?.items) && raw.items) ||
    (Array.isArray(raw?.data) && raw.data) ||
    (Array.isArray(raw) && raw) || [];
  const number = Number(raw?.number ?? raw?.page ?? 0);
  const totalPages = Number(raw?.totalPages ?? raw?.pages ?? 1);
  const totalElements = Number(raw?.totalElements ?? raw?.total ?? arr.length);
  return { content: arr, number, totalPages, totalElements };
}

/* ===== Booking options DTOs ===== */
export type BusinessType = 'RESTAURANT' | 'SPA' | 'EXPERIENCE' | 'OTHER' | string;

export interface PrestationDto {
  id: number;
  name: string;
  description?: string;
  durationMinutes?: number;
  price?: number;
}

export interface BookingOptionsDto {
  etablissementId?: number;
  businessType: BusinessType;
  prestations: PrestationDto[];
}
/* ================================= */

export interface NextReservationDto {
  reservationId: number;
  dateReservation: string;
  heureDebut: string | null;
  heureFin?: string | null;
  prestationNom: string | null;
  clientNom: string | null;
  clientPrenom: string | null;
}

export interface DashboardMetricsDto {
  waitingCount: number;
  reservationsTodayCount: number;
  next: NextReservationDto | null;
  nextBlock: NextReservationDto[]; // NEW
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly baseUrl = `${environment.apiUrl}/reservations`;
  private readonly etabBaseUrl = `${environment.apiUrl}/etablissements`;

  constructor(private http: HttpClient) {}

  getBookingOptions(etablissementId: number): Observable<BookingOptionsDto> {
    return this.http.get<BookingOptionsDto>(`${this.etabBaseUrl}/${etablissementId}/booking-options`);
  }
  getBookingOptionsMine(): Observable<BookingOptionsDto> {
    return this.http.get<BookingOptionsDto>(`${this.baseUrl}/booking-options/mine`);
  }

  listMine(
    page = 0,
    size = 1000,
    sort = 'dateReservation,asc',
    from?: string,
    to?: string,
    statut?: string | StatutReservation
  ): Observable<Page<ReservationListItem>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    if (from && from.trim()) params = params.set('from', from);
    if (to && to.trim()) params = params.set('to', to);
    const s = this.coerceStatut(statut);
    if (s) params = params.set('statut', s);

    return this.http.get<any>(`${this.baseUrl}/mine`, { params }).pipe(
      map(res => normalizePage<ReservationListItem>(res))
    );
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

  createFlex(payload: {
    etablissementId?: number;
    clientId: number;
    date: string;
    time: string | Date;
    note?: string;
    partySize?: number;
    prestationId?: number;
    collaborateurId?: number;
  }): Observable<ReservationResponse> {
    const body: any = {
      etablissementId: payload.etablissementId ?? null,
      clientId: payload.clientId,
      date: payload.date,
      time: this.toHHMM(payload.time),
      note: payload.note ?? null
    };
    if (payload.prestationId != null) body.prestationId = payload.prestationId;
    if (payload.partySize != null) body.partySize = payload.partySize;
    if (payload.collaborateurId != null) body.collaborateurId = payload.collaborateurId;

    return this.http.post<ReservationResponse>(`${this.baseUrl}/flex`, body);
  }

  updateStatus(id: number, statut: StatutReservation | string): Observable<ReservationResponse> {
    const s = this.coerceStatut(statut);
    if (!s) return throwError(() => new Error('Invalid statut'));
    return this.http.patch<ReservationResponse>(`${this.baseUrl}/${id}/status`, { statut: s });
  }
  acceptReservation(id: number): Observable<ReservationResponse> {
    return this.http.put<ReservationResponse>(`${this.baseUrl}/${id}/accept`, {});
  }
  refuseReservation(id: number): Observable<ReservationResponse> {
    return this.http.put<ReservationResponse>(`${this.baseUrl}/${id}/reject`, {});
  }

  /** ---- Single call for dashboard ---- */
  metricsToday(): Observable<DashboardMetricsDto> {
    return this.http.get<DashboardMetricsDto>(`${this.baseUrl}/metrics/today`).pipe(
      catchError(() => of({
        waitingCount: 0,
        reservationsTodayCount: 0,
        next: null,
        nextBlock: []
      } satisfies DashboardMetricsDto))
    );
  }

  // ---- private helpers ----
  private coerceStatut(s?: string | StatutReservation | null): string | undefined {
    if (!s) return undefined;
    return String(s).trim() || undefined;
  }
  private toHHMM(t: string | Date): string {
    if (t instanceof Date) {
      const hh = `${t.getHours()}`.padStart(2, '0');
      const mm = `${t.getMinutes()}`.padStart(2, '0');
      return `${hh}:${mm}`;
    }
    if (/^\d{2}:\d{2}:\d{2}$/.test(t)) return t.slice(0, 5);
    return t;
  }
   listPendingMine(
    page = 0,
    size = 100,
    sort = 'dateReservation,asc',
    from?: string,
    to?: string
  ): Observable<Page<ReservationListItem>> {
    return this.listMine(page, size, sort, from, to, 'PENDING');
  }
}
