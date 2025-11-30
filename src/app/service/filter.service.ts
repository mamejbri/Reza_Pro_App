import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type BusinessTypeCode = 'RESTAURANT' | 'SPA' | 'ACTIVITY';

export interface FilterOption {
  id: number;
  group: string;   // ex: "CUISINE"
  libelle: string; // ex: "Marocain"
}

export interface FilterGroupResponse {
  group: string;           // code enum côté back
  options: FilterOption[]; // liste des options
}

@Injectable({ providedIn: 'root' })
export class FilterService {
  private readonly baseUrl = `${environment.apiUrl}/filters`;

  constructor(private http: HttpClient) {}

  /** Liste des groupes + options actifs pour un businessType donné */
  getOptions(businessType: BusinessTypeCode): Observable<FilterGroupResponse[]> {
    const params = new HttpParams().set('businessType', businessType);
    return this.http.get<FilterGroupResponse[]>(`${this.baseUrl}/options`, { params });
  }

  /** Filtres actuellement sélectionnés pour l'établissement connecté */
  getMyFilters(): Observable<FilterOption[]> {
    return this.http.get<FilterOption[]>(`${this.baseUrl}/me`);
  }

  /** Met à jour la sélection de filtres de l'établissement connecté */
  updateMyFilters(filterIds: number[]): Observable<FilterOption[]> {
    return this.http.put<FilterOption[]>(`${this.baseUrl}/me`, { filterIds });
  }
}
