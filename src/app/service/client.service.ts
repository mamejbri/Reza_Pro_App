import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Client, ClientUpsertRequest, Page } from '../model/client.model';
import { environment } from '../../environments/environment';
import { Option } from '../model/option.model';

@Injectable({ providedIn: 'root' })
export class ClientsService {
  private readonly baseUrl = `${environment.apiUrl}/clients`;

  constructor(private http: HttpClient) {}

  private sanitizeSort(sort?: string | null): string | null {
    if (!sort) return null;
    const allowed = ['id', 'nom', 'prenom', 'email', 'numeroTelephone', 'genre'];
    const [field, dir = 'asc'] = sort.split(',');
    return allowed.includes(field) ? `${field},${dir}` : 'id,desc';
  }

  options(q?: string, limit = 20): Observable<Option[]> {
    let params = new HttpParams().set('limit', limit);
    if (q && q.trim()) params = params.set('q', q.trim());
    return this.http.get<Option[]>(`${this.baseUrl}/options`, { params });
  }

  listMine(
    page = 0,
    size = 10,
    sort: string | null = 'id,desc',
    search?: string
  ): Observable<Page<Client>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    const safeSort = this.sanitizeSort(sort);
    if (safeSort) params = params.set('sort', safeSort);

    // controller expects "search"
    if (search && search.trim()) params = params.set('search', search.trim());

    return this.http.get<Page<Client>>(`${this.baseUrl}/mine`, { params });
  }

  create(body: ClientUpsertRequest): Observable<Client> {
    // controller: @PostMapping on /clients (not /mine)
    return this.http.post<Client>(`${this.baseUrl}/mine`, body);
  }

  update(id: number, body: ClientUpsertRequest): Observable<Client> {
    return this.http.put<Client>(`${this.baseUrl}/${id}`, body);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
