import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface HistoryItem {
  id: number;
  type: string;
  recipient: string;
  content: string;
  sentAt: string;
}

@Injectable({ providedIn: 'root' })
export class MessageHistoryService {

  private base = `${environment.apiUrl}/api/messages/history`;
  
  constructor(private http: HttpClient) {}

  getHistory(page = 0, size = 50): Observable<{ content: HistoryItem[] }> {
    return this.http.get<{ content: HistoryItem[] }>(this.base, {
      params: {
        page,
        size
      }
    });
  }

   delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
