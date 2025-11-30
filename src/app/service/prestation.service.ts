import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Option } from '../model/option.model';
import { Page } from './prestation-categorie.service';

export interface PrestationMin {
  id?: number;
  nom?: string;
  durationMinutes?: number | null;
}

export interface PrestationRequest {
  id: number;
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

  getAll(): Observable<PrestationRequest[]> {
    return this.http.get<PrestationRequest[]>(this.baseUrl);
  }

  getById(id: number): Observable<PrestationRequest> {
    return this.http.get<PrestationRequest>(`${this.baseUrl}/${id}`);
  }

  create(payload: PrestationRequest): Observable<PrestationRequest> {
    return this.http.post<PrestationRequest>(this.baseUrl, payload);
  }

  update(id: number, payload: PrestationRequest): Observable<PrestationRequest> {
    return this.http.put<PrestationRequest>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** Retourne toutes les prestations (actives + archivées) d’une catégorie */
  getByCategorie(categorieId: number): Observable<PrestationRequest[]> {
    return this.http.get<PrestationRequest[]>(`${this.baseUrl}/categorie/${categorieId}`);
  }

  listMine(page = 0, size = 50, sort: string | null = 'nom,asc'): Observable<Page<PrestationMin>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (sort) params = params.set('sort', sort);
    return this.http.get<Page<PrestationMin>>(`${this.baseUrl}/mine`, { params });
  }

  options(q?: string, limit = 20): Observable<Option[]> {
    let params = new HttpParams().set('limit', limit);
    if (q && q.trim()) params = params.set('q', q.trim());
    return this.http.get<Option[]>(`${this.baseUrl}/options`, { params });
  }

  /** Archive (hidden = true) */
  archive(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/archive`, {});
  }

  /** Restore (hidden = false) */
  restore(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/restore`, {});
  }
}
