import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PrestationRequest {
  nom: string;
  description?: string;
  visible: boolean;
  validated: boolean;
  showAsUnavailable: boolean;
  hidden: boolean;
  prixFixe?: number;
  prixMin?: number;
  prixMax?: number;
  durationMinutes?: number;
  preparationTimeMinutes?: number;
  categorieId?: number;
  collaborateursIds?: number[];
  ressourcesIds?: number[];
}

@Injectable({ providedIn: 'root' })
export class PrestationService {
  private readonly baseUrl = `${environment.apiUrl}/prestations`;

  constructor(private http: HttpClient) {}

  create(payload: PrestationRequest): Observable<any> {
    return this.http.post<any>(this.baseUrl, payload);
  }
}
