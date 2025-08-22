import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  StatutReservation,
  ReservationListItem,
  ReservationResponse,
  ReservationRequest
} from '../model/reservation.model';
import { environment } from '../../environments/environment';

/** ========= Unified paging shape (exported) ========= */
export interface Page<T> {
  content: T[];
  number: number;
  totalPages: number;
  totalElements: number;
}

/** Tolerant normalizer: accepts {content:[]}, {items:[]}, {data:[]}, or plain [] */
export function normalizePage<T>(raw: any): Page<T> {
  // Case A: already in expected Spring Page shape
  if (raw && Array.isArray(raw.content)) {
    return {
      content: raw.content,
      number: Number(raw.number ?? 0),
      totalPages: Number(raw.totalPages ?? 1),
      totalElements: Number(raw.totalElements ?? raw.content.length ?? 0),
    };
  }

  // Case B: different keys or bare array
  const arr =
    (Array.isArray(raw?.items) && raw.items) ||
    (Array.isArray(raw?.data) && raw.data) ||
    (Array.isArray(raw) && raw) || [];

  const number = Number(raw?.number ?? raw?.page ?? 0);
  const totalPages = Number(raw?.totalPages ?? raw?.pages ?? 1);
  const totalElements = Number(raw?.totalElements ?? raw?.total ?? arr.length);

  return { content: arr, number, totalPages, totalElements };
}

/* ===== Booking options DTOs (Restaurant vs Experience) ===== */
export type BusinessType =
  | 'RESTAURANT'
  | 'SPA'
  | 'EXPERIENCE'
  | 'OTHER'
  | string;

export interface PrestationDto {
  id: number;
  name: string;
  description?: string;
  durationMinutes?: number;
  price?: number;
}

export interface BookingOptionsDto {
  etablissementId?: number;       // <-- include id so UI can fallback
  businessType: BusinessType;
  prestations: PrestationDto[];   // empty for restaurant
}
/* ========================================================== */

export interface NextReservationDto {
  reservationId: number;
  dateReservation: string;       // 'YYYY-MM-DD'
  heureDebut: string | null;     // 'HH:mm' or 'HH:mm:ss'
  heureFin?: string | null;      // 'HH:mm' or 'HH:mm:ss'
  prestationNom: string | null;
  clientNom: string | null;
  clientPrenom: string | null;
}

export interface DashboardMetricsDto {
  waitingCount: number;
  reservationsTodayCount: number;
  next: NextReservationDto | null;
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly baseUrl = `${environment.apiUrl}/reservations`;
  private readonly etabBaseUrl = `${environment.apiUrl}/etablissements`;

  constructor(private http: HttpClient) {}

  /** --- Booking options (by id + mine) --- */
  getBookingOptions(etablissementId: number): Observable<BookingOptionsDto> {
    return this.http.get<BookingOptionsDto>(`${this.etabBaseUrl}/${etablissementId}/booking-options`);
  }
  getBookingOptionsMine(): Observable<BookingOptionsDto> {
    // Your controller with /reservations/booking-options/mine
    return this.http.get<BookingOptionsDto>(`${this.baseUrl}/booking-options/mine`);
  }

  /** --- List / CRUD --- */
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

  listPendingMine(
    page = 0,
    size = 100,
    sort = 'dateReservation,asc',
    from?: string,
    to?: string
  ): Observable<Page<ReservationListItem>> {
    return this.listMine(page, size, sort, from, to, 'PENDING');
  }

  getOne(id: number): Observable<ReservationResponse> {
    return this.http.get<ReservationResponse>(`${this.baseUrl}/${id}`);
  }

  /** Legacy create/update (kept for Experience edit path) */
  create(body: ReservationRequest): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(this.baseUrl, body);
  }
  update(id: number, body: ReservationRequest): Observable<ReservationResponse> {
    return this.http.put<ReservationResponse>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** --- Flexible create (Restaurant vs Experience) --- */
  createFlex(payload: {
    etablissementId?: number;            // allow fallback from /mine
    clientId: number;
    date: string;                        // YYYY-MM-DD
    time: string | Date;                 // HH:mm or Date
    note?: string;
    partySize?: number;                  // Restaurant
    prestationId?: number;               // Experience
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

    // You wired this to POST /reservations (or /reservations/flex if you added that endpoint)
    return this.http.post<ReservationResponse>(`${this.baseUrl}/flex`, body);
  }

  /** --- Status helpers --- */
  updateStatus(id: number, statut: StatutReservation | string): Observable<ReservationResponse> {
    const s = this.coerceStatut(statut);
    if (!s) return throwError(() => new Error('Invalid statut'));

    return this.http.patch<ReservationResponse>(`${this.baseUrl}/mine/${id}/status`, { statut: s }).pipe(
      catchError(() =>
        this.http.patch<ReservationResponse>(`${this.baseUrl}/${id}/status`, { statut: s }).pipe(
          catchError(() => {
            if (s === 'CONFIRMED') return this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/accept`, {});
            if (s === 'REFUSED' || s === 'CANCELED') return this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/refuse`, {});
            return throwError(() => new Error('No status endpoint available'));
          })
        )
      )
    );
  }
  acceptReservation(id: number): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.baseUrl}/mine/${id}/accept`, {}).pipe(
      catchError(() => this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/accept`, {}).pipe(
        catchError(() => this.updateStatus(id, 'CONFIRMED'))
      ))
    );
  }
  refuseReservation(id: number): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.baseUrl}/mine/${id}/refuse`, {}).pipe(
      catchError(() => this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/refuse`, {}).pipe(
        catchError(() => this.updateStatus(id, 'REFUSED'))
      ))
    );
  }

  /** --- Dashboard helpers --- */
  metricsToday(): Observable<DashboardMetricsDto> {
    const todayIso = this.todayIso();
    return this.http.get<DashboardMetricsDto>(`${this.baseUrl}/metrics/today`).pipe(
      catchError(() =>
        this.http.get<DashboardMetricsDto>(`${this.baseUrl}/metrics/today`).pipe(
          catchError(() =>
            forkJoin({
              counts: this.metricsCountsTodayOnly(),
              next: this.nextMine(todayIso)
            }).pipe(
              map(({ counts, next }) => ({
                waitingCount: counts.waitingCount,
                reservationsTodayCount: counts.reservationsTodayCount,
                next
              }))
            )
          )
        )
      )
    );
  }

  nextMine(dateIso: string): Observable<NextReservationDto | null> {
    const params = new HttpParams().set('date', dateIso);
    return this.http.get<NextReservationDto>(`${this.baseUrl}/next`, { params, observe: 'response' }).pipe(
      map((res: HttpResponse<NextReservationDto>) => res.body ?? null),
      catchError(() =>
        this.http.get<NextReservationDto>(`${this.baseUrl}/next`, { params, observe: 'response' }).pipe(
          map((res: HttpResponse<NextReservationDto>) => res.body ?? null),
          catchError(() => of(null))
        )
      )
    );
  }

  closestToday(): Observable<NextReservationDto | null> {
    return this.http.get<NextReservationDto>(`${this.baseUrl}/closest-today`, { observe: 'response' })
      .pipe(map(res => res.body ?? null), catchError(() => of(null)));
  }

  /** --- private --- */
  private metricsCountsTodayOnly(): Observable<{ waitingCount: number; reservationsTodayCount: number }> {
    return this.http.get<{ waitingCount: number; reservationsTodayCount: number }>(`${this.baseUrl}/metrics/today`)
      .pipe(catchError(() => of({ waitingCount: 0, reservationsTodayCount: 0 })));
  }

  private todayIso(): string {
    const now = new Date();
    const u = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    return u.toISOString().slice(0, 10);
  }

  private coerceStatut(s?: string | StatutReservation | null): string | undefined {
    if (!s) return undefined;
    return String(s).trim() || undefined;
  }

  /** Normalize Date/'HH:mm'/'HH:mm:ss' to 'HH:mm' */
  private toHHMM(t: string | Date): string {
    if (t instanceof Date) {
      const hh = `${t.getHours()}`.padStart(2, '0');
      const mm = `${t.getMinutes()}`.padStart(2, '0');
      return `${hh}:${mm}`;
    }
    if (/^\d{2}:\d{2}:\d{2}$/.test(t)) return t.slice(0, 5);
    return t; // assume already 'HH:mm'
  }
}
