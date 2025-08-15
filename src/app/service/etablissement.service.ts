import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Etablissement } from '../model/etablissement.model';

@Injectable({ providedIn: 'root' })
export class EtablissementService {
  private readonly baseUrl = `${environment.apiUrl}/etablissements`;

  constructor(private http: HttpClient) {}
 getCurrentEtablissement(): Observable<Etablissement> {
    return this.http.get<Etablissement>(`${this.baseUrl}/me`);
  }
  updateDescription(description: string): Observable<void> {
    // If your backend expects { description: string }
    return this.http.put<void>(`${this.baseUrl}/description`, { description });
  }

  // Or, if it expects the whole entity, adjust accordingly.
}
