// src/app/service/opening-hours.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type WorkingDays = 'MONDAY'|'TUESDAY'|'WEDNESDAY'|'THURSDAY'|'FRIDAY'|'SATURDAY'|'SUNDAY';

export interface DayHoursDto {
  day: WorkingDays;
  heureOuvertureMatin?: string | null;
  heureFermetureMatin?: string | null;
  heureOuvertureMidi?: string | null;
  heureFermetureMidi?: string | null;
}

export interface UpdateOpeningHoursRequest {
  days: DayHoursDto[];
}

@Injectable({ providedIn: 'root' })
export class OpeningHoursService {
  private readonly baseUrl = `${environment.apiUrl}/opening-hours`;

  constructor(private http: HttpClient) {}

  getMine(): Observable<DayHoursDto[]> {
    return this.http.get<DayHoursDto[]>(this.baseUrl);
  }

  update(req: UpdateOpeningHoursRequest): Observable<void> {
    return this.http.put<void>(this.baseUrl, req);
  }
}
