// src/app/services/prestation-categorie.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// ------------ Types ------------
export interface PrestationCategorieDTO {
  id: number;
  nom: string;
  description?: string | null;
}

export interface CreatePrestationCategorieRequest {
  nom: string;
  description?: string | null;
}

export interface UpdatePrestationCategorieRequest {
  nom?: string;
  description?: string | null;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
}

// ------------ Service ------------
@Injectable({ providedIn: 'root' })
export class PrestationCategorieService {
  private readonly baseUrl = `${environment.apiUrl}/prestation-categories`;

  constructor(private http: HttpClient) {}

  /** Build auth headers from localStorage token */
  private authOptions(extra?: { params?: HttpParams }) {
    const token = localStorage.getItem('token');
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();

    return { headers, ...(extra ?? {}) };
  }

  list(page = 0, size = 20, sort = 'id,desc'): Observable<Page<PrestationCategorieDTO>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);

    return this.http.get<Page<PrestationCategorieDTO>>(
      this.baseUrl,
      this.authOptions({ params })
    );
    }

  getById(id: number): Observable<PrestationCategorieDTO> {
    return this.http.get<PrestationCategorieDTO>(
      `${this.baseUrl}/${id}`,
      this.authOptions()
    );
  }

  create(payload: CreatePrestationCategorieRequest): Observable<PrestationCategorieDTO> {
    return this.http.post<PrestationCategorieDTO>(
      this.baseUrl,
      payload,
      this.authOptions()
    );
  }

  update(id: number, payload: UpdatePrestationCategorieRequest): Observable<PrestationCategorieDTO> {
    return this.http.put<PrestationCategorieDTO>(
      `${this.baseUrl}/${id}`,
      payload,
      this.authOptions()
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${id}`,
      this.authOptions()
    );
  }
}
