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
import { Page } from './prestation-categorie.service';
import { environment } from '../../environments/environment';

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

  constructor(private http: HttpClient) {}

  // ---------- LIST / CRUD ----------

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

    return this.http.get<Page<ReservationListItem>>(`${this.baseUrl}/mine`, { params });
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

  create(body: ReservationRequest): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(this.baseUrl, body);
  }

  update(id: number, body: ReservationRequest): Observable<ReservationResponse> {
    return this.http.put<ReservationResponse>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // ---------- STATUS HELPERS ----------

  updateStatus(id: number, statut: StatutReservation | string): Observable<ReservationResponse> {
    const s = this.coerceStatut(statut);
    if (!s) return throwError(() => new Error('Invalid statut'));

    return this.http.patch<ReservationResponse>(`${this.baseUrl}/mine/${id}/status`, { statut: s }).pipe(
      catchError(() =>
        this.http.patch<ReservationResponse>(`${this.baseUrl}/${id}/status`, { statut: s }).pipe(
          catchError(() => {
            if (s === 'CONFIRMED') {
              return this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/accept`, {});
            }
            if (s === 'REFUSED' || s === 'CANCELED') {
              return this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/refuse`, {});
            }
            return throwError(() => new Error('No status endpoint available'));
          })
        )
      )
    );
  }

  acceptReservation(id: number): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.baseUrl}/mine/${id}/accept`, {}).pipe(
      catchError(() =>
        this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/accept`, {}).pipe(
          catchError(() => this.updateStatus(id, 'CONFIRMED'))
        )
      )
    );
  }

  refuseReservation(id: number): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.baseUrl}/mine/${id}/refuse`, {}).pipe(
      catchError(() =>
        this.http.post<ReservationResponse>(`${this.baseUrl}/${id}/refuse`, {}).pipe(
          catchError(() => this.updateStatus(id, 'REFUSED'))
        )
      )
    );
  }

  // ---------- DASHBOARD HELPERS ----------

  /**
   * Combined metrics: waiting count + today's count + strict next (future).
   */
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

  /**
   * Strict "next" for the current établissement (future only, based on given date).
   */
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

  /**
   * NEW: Closest reservation of today (even if already started).
   */
  closestToday(): Observable<NextReservationDto | null> {
    return this.http
      .get<NextReservationDto>(`${this.baseUrl}/closest-today`, { observe: 'response' })
      .pipe(
        map(res => res.body ?? null),
        catchError(() => of(null))
      );
  }

  // ---------- PRIVATE ----------

  private metricsCountsTodayOnly(): Observable<{ waitingCount: number; reservationsTodayCount: number }> {
    return this.http
      .get<{ waitingCount: number; reservationsTodayCount: number }>(`${this.baseUrl}/metrics/today`)
      .pipe(
        catchError(() => of({ waitingCount: 0, reservationsTodayCount: 0 }))
      );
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
}
