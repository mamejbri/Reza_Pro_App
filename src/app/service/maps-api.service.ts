import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PlacePrediction {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text: string;
    secondary_text?: string;
  };
}

export interface AutocompleteResponse {
  status: 'OK' | 'ZERO_RESULTS' | string;
  predictions: PlacePrediction[];
}

export interface AddressComponent {
  long_name: string;
  short_name: string;
  types: string[]; // e.g. ['locality','political']
}

export interface PlaceDetailsResult {
  place_id: string;
  name?: string;
  formatted_address?: string;
  geometry?: { location: { lat: number; lng: number } };
  international_phone_number?: string;
  formatted_phone_number?: string;
  website?: string;
  address_components?: AddressComponent[];
}

export interface PlaceDetailsResponse {
  status: 'OK' | string;
  result?: PlaceDetailsResult;
}

@Injectable({ providedIn: 'root' })
export class MapsApiService {
  private base = `${environment.apiUrl}/maps`;
  private sessionToken = uuidv4();

  constructor(private http: HttpClient) {}

  newSession(): void {
    this.sessionToken = uuidv4();
  }

  autocomplete(
    input: string,
    types: 'geocode' | 'establishment' = 'geocode',
    lang = 'fr',
    region = 'tn'
  ): Observable<AutocompleteResponse> {
    const params = new HttpParams()
      .set('input', input)
      .set('sessionToken', this.sessionToken)
      .set('language', lang)
      .set('region', region)
      .set('types', types);

    return this.http.get<AutocompleteResponse>(`${this.base}/autocomplete`, { params });
  }

  placeDetails(placeId: string, lang = 'fr'): Observable<PlaceDetailsResponse> {
    const params = new HttpParams()
      .set('placeId', placeId)
      .set('sessionToken', this.sessionToken)
      .set('language', lang);

    return this.http.get<PlaceDetailsResponse>(`${this.base}/place-details`, { params });
  }

  /** Alias so you can call maps.details(...) in components */
  details(placeId: string, lang = 'fr'): Observable<PlaceDetailsResponse> {
    return this.placeDetails(placeId, lang);
  }
}
