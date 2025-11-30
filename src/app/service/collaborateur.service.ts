import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Option } from '../model/option.model';

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface CollaborateurDTO {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  notification: boolean;
}

export interface CreateCollaborateurRequest {
  prenom: string;
  nom: string;
  email: string;
  notification: boolean;
}

export interface UpdateCollaborateurRequest {
  prenom?: string;
  nom?: string;
  email?: string;
  notification?: boolean;
}


@Injectable({ providedIn: 'root' })
export class CollaborateurService {
  private readonly baseUrl = `${environment.apiUrl}/collaborateurs`;
  constructor(private http: HttpClient) {}

  list(page = 0, size = 50, sort = 'id,desc'): Observable<Page<CollaborateurDTO>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sort', sort);
    return this.http.get<Page<CollaborateurDTO>>(this.baseUrl, { params });
  }

  create(payload: CreateCollaborateurRequest): Observable<CollaborateurDTO> {
    return this.http.post<CollaborateurDTO>(this.baseUrl, payload);
  }

  update(id: number, payload: UpdateCollaborateurRequest): Observable<CollaborateurDTO> {
    return this.http.put<CollaborateurDTO>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** OLD endpoint for Agenda: /collaborateurs/options (no prestation filter) */
  optionsAgenda(q?: string, limit = 100): Observable<Option[]> {
    let params = new HttpParams().set('limit', String(limit));
    if (q && q.trim()) params = params.set('q', q.trim());
    return this.http.get<Option[]>(`${this.baseUrl}/options`, { params });
  }

  /** NEW endpoint for Add Réza: /collaborateurs/options/by-prestation?prestationId= */
  optionsByPrestation(prestationId: number, q?: string, limit = 100): Observable<Option[]> {
    let params = new HttpParams().set('prestationId', String(prestationId)).set('limit', String(limit));
    if (q && q.trim()) params = params.set('q', q.trim());
    return this.http.get<Option[]>(`${this.baseUrl}/options/by-prestation`, { params });
  }
}
