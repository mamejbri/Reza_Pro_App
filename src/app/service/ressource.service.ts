import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface RessourceDTO {
  id: number; // ✅ changed from string
  nom: string;
  quantite: number;
  description?: string;
  createdBy?: string;
}

export interface CreateRessourceRequest {
  nom: string;
  quantite: number;
  description?: string;
}

export interface UpdateRessourceRequest {
  nom?: string;
  quantite?: number;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class RessourceService {
  private readonly baseUrl = `${environment.apiUrl}/ressources`;

  constructor(private http: HttpClient) {}

  list(page = 0, size = 50, sort = 'id,desc'): Observable<Page<RessourceDTO>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    return this.http.get<Page<RessourceDTO>>(this.baseUrl, { params });
  }

  create(payload: CreateRessourceRequest): Observable<RessourceDTO> {
    return this.http.post<RessourceDTO>(this.baseUrl, payload);
  }

  update(id: number, payload: UpdateRessourceRequest): Observable<RessourceDTO> { // ✅ number
    return this.http.put<RessourceDTO>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> { // ✅ number
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
