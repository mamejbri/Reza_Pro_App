import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AnalyticsPayload } from '../model/analytics.models';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {

  private base = `${environment.apiUrl}/analytics`;

  constructor(private http: HttpClient) {}

  private params(fromISO: string, toISO: string): HttpParams {
    return new HttpParams()
      .set('start', `${fromISO}T00:00:00`)
      .set('end', `${toISO}T23:59:59`);
  }

  fetchWindow(
    etabId: number,
    fromISO: string,
    toISO: string
  ): Observable<AnalyticsPayload> {
    const p = this.params(fromISO, toISO);
    return this.http.get<AnalyticsPayload>(
      `${this.base}/all`,
      { params: p }
    );
  }
}
