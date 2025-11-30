import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// Adjust base URL to your env if needed
const BASE = `${environment.apiUrl}/uploads`;

export interface UploadResponse {
  storageKey: string;
  originalFileName: string;
  contentType: string;
  width: number;
  height: number;
}

@Injectable({ providedIn: 'root' })
export class UploadService {
  constructor(private http: HttpClient) {}

  uploadImage(file: File): Observable<UploadResponse> {
    const form = new FormData();
    form.append('file', file);
    // endpoint: POST /api/reza/uploads/images
    return this.http.post<UploadResponse>(`${BASE}/images`, form);
    // if you support pdfs later: `${BASE}/pdfs`
  }
}
