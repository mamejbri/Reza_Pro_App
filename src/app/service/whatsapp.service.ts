import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WhatsAppService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /** Backend expects: POST /dev/wa/text?to=E164&msg=... */
  sendText(to: string, msg: string): Observable<string> {
    const params = new HttpParams()
      .set('to', to.replace(/\s+/g, '')) // strip spaces
      .set('msg', msg ?? '');
    return this.http.post(`${this.base}/wa/send-template`, null, { params, responseType: 'text' })
      .pipe(map(r => r || 'OK'));
  }
}
