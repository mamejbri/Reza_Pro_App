import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type TimeUnit = 'min' | 'hour' | 'day' | 'month'; // must match your backend enum names (map if different)

export interface BookingCancelConfigDto {
  priseRdvMinValeur: number | null;
  priseRdvMinUnite: TimeUnit | null;
  priseRdvMaxValeur: number | null;
  priseRdvMaxUnite: TimeUnit | null;
  annulationRdvValeur: number | null;
  annulationRdvUnite: TimeUnit | null;
}

@Injectable({ providedIn: 'root' })
export class BookingSettingsService {
  private readonly baseUrl = `${environment.apiUrl}/booking-config`;

  constructor(private http: HttpClient) {}

  get(): Observable<BookingCancelConfigDto> {
    return this.http.get<BookingCancelConfigDto>(this.baseUrl);
  }

  update(dto: BookingCancelConfigDto): Observable<void> {
    return this.http.put<void>(this.baseUrl, dto);
  }
}
