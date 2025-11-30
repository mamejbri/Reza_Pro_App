import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ReservationListItem } from '../model/reservation.model';

export type ReviewSummaryDto = {
  etablissementId: number;
  count: number;
  average: number;
};

export type AvisListItem = {
  id: number;
  rating?: number;             // or "note"
  note?: number;
  contenu?: string | null;     // or "commentaire"
  commentaire?: string | null;
  createdDate?: string | null; // or "date"
  date?: string | null;

  clientName?: string | null;
  firstName?: string | null; lastName?: string | null;
  prenom?: string | null; nom?: string | null;

  contested?: boolean;
  statut?: string; // e.g. 'CONTESTED'
};

@Injectable({ providedIn: 'root' })
export class AvisService {
  constructor(private http: HttpClient) {}
  private base = `${environment.apiUrl}/avis`;

  
  getSummary(): Observable<ReviewSummaryDto> {
    return this.http.get<ReviewSummaryDto>(`${this.base}/summary/${0}`);
  }

 getReservationForAvis(reservationId: number): Observable<ReservationListItem> {
    return this.http.get<ReservationListItem>(`${this.base}/by-reservation/${reservationId}`);
  }

  listForEtablissement(): Observable<AvisListItem[]> {
    return this.http.get<AvisListItem[]>(`${this.base}/etablissement/${0}`);
  }

  contest(id: number) {
    return this.http.patch(`${this.base}/${id}/contest`, {});
  }

  reply(id: number, message: string) {
    return this.http.patch(`${this.base}/${id}/reply`, { message });
  }

  delete(id: number) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
