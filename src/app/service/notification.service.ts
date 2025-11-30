// src/app/service/notification.service.ts
import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export type NotificationType = 'RECEIVED' | 'MODIFIED' | 'CANCELED';
export type NotificationStatus = 'UNREAD' | 'READ';

export interface NotificationItem {
  id: number;
  establishmentId: number;
  reservationId: number;
  type: NotificationType;
  status: NotificationStatus;
  title: string;
  message: string;
  payload?: string | null;
  createdDate?: string;
}

type EventPayload = {
  event: 'created' | 'updated' | 'badge' | 'keepalive';
  notification?: NotificationItem;
  unreadCount?: number;
};

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private es?: EventSource;
 base = `${environment.apiUrl}/notifications`;

  constructor(private http: HttpClient, private zone: NgZone) {}

  fetchLatestForCurrentEtablissement() {
    return this.http.get<NotificationItem[]>(`${this.base}`).toPromise();
  }
  markAsRead(id: number) {
    return this.http.patch(`${this.base}/${id}/read`, { read: true }).toPromise();
  }
  markAllAsRead() {
    // (implement a backend endpoint if you like)
    return Promise.resolve();
  }

  connect(onEvent: (e: EventPayload) => void) {
    if (this.es) return;
    const url = `${this.base}/stream`;

    this.es = new EventSource(url, { withCredentials: true });
    const forward = (ev: MessageEvent) => {
      try {
        const data = JSON.parse(ev.data);
        this.zone.run(() => onEvent(data));
      } catch {}
    };

    this.es.addEventListener('hello', forward as any);
    this.es.addEventListener('created', forward as any);
    this.es.addEventListener('updated', forward as any);
    this.es.addEventListener('badge', forward as any);
    this.es.addEventListener('keepalive', forward as any);

    this.es.onerror = () => {
      // EventSource auto-reconnects; you can show a small "reconnecting…" UI if wanted
    };
  }

  disconnect() {
    if (this.es) {
      this.es.close();
      this.es = undefined;
    }
  }
}
