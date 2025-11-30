import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// Adjust base URL to your env if needed
const BASE = `${environment.apiUrl}/etablissements/me/photos`;

export interface PhotoItem {
  id: number;
  url: string;
  caption: string | null;
  primary: boolean;
  sortIndex: number;
  menuPhoto?: boolean;
}

export interface AddPhotoPayload {
  storageKey: string;
  originalFileName: string;
  contentType: string;
  width: number;
  height: number;
  caption: string | null;
}

@Injectable({ providedIn: 'root' })
export class GalleryService {
  constructor(private http: HttpClient) {}

  /** List photos (sorted ASC by backend) */
  list(): Observable<PhotoItem[]> {
    return this.http.get<PhotoItem[]>(`${BASE}/mine`);
  }

  /** Add photo created from an uploaded blob */
  add(body: AddPhotoPayload): Observable<void> {
    return this.http.post<void>(BASE, body);
  }
 setMenuPhoto(id: number, menuPhoto: boolean): Observable<void> {
    return this.http.patch<void>(`${BASE}/${id}`, { menuPhoto });
  }
  /** Update caption */
  updateCaption(id: number, caption: string | null): Observable<void> {
    return this.http.put<void>(`${BASE}/${id}/caption`, { caption });
  }

  /** Set as primary photo */
  setPrimary(id: number): Observable<void> {
    return this.http.put<void>(`${BASE}/${id}/primary`, {});
  }

  /** Delete photo */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/${id}`);
  }

  /**
   * Reorder photo to a new zero-based position.
   * Backend should shift others accordingly.
   */
  reorder(orderedIds: number[]): Observable<void> {
  return this.http.put<void>(`${BASE}/reorder`, { orderedIds });
}
updatePrimary(id: number): Observable<void> {
  return this.http.patch<void>(`${BASE}/${id}`, { primary: true });
}

}
