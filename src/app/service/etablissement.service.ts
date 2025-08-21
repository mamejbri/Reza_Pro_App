import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Etablissement } from '../model/etablissement.model';
export interface UpdateAddressPayload {
  streetName: string;
  addressComplement?: string | null;
  country: string;
  postalCode: string;
  city: string;
}
export interface EtablissementAddress {
  streetName: string;
  addressComplement?: string | null;
  country: string;
  postalCode: string;
  city: string;
  description:string;
}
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
getInfo() {
    return this.http.get<EtablissementAddress>(`${this.baseUrl}/mine/info`);
  }
updateAddress(payload: UpdateAddressPayload): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/mine/address`, payload);
  }
}
