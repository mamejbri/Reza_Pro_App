import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, Page } from '../model/category.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly baseUrl = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) {}

  /** Get all categories (non-paged). Backend should expose GET /categories */
  listAll(): Observable<Category[]> {
    return this.http.get<Category[]>(this.baseUrl);
  }

  /** Paged list: GET /categories/page?page=0&size=20&search=...&active=true */
  listPaged(
    page = 0,
    size = 20,
    search?: string,
    active?: boolean
  ): Observable<Page<Category>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (search && search.trim()) params = params.set('search', search.trim());
    if (active !== undefined) params = params.set('active', String(active));

    return this.http.get<Page<Category>>(`${this.baseUrl}/page`, { params });
  }

  /** GET /categories/{id} */
  getById(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.baseUrl}/${id}`);
  }

  /** POST /categories */
  create(body: Partial<Category>): Observable<Category> {
    return this.http.post<Category>(this.baseUrl, body);
  }

  /** PUT /categories/{id} */
  update(id: number, body: Partial<Category>): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/${id}`, body);
  }

  /** DELETE /categories/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
