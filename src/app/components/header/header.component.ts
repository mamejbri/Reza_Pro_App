import { Component, HostListener, Inject, PLATFORM_ID, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { Popover, PopoverModule } from 'primeng/popover';
import { BadgeModule } from 'primeng/badge';
import { DividerModule } from 'primeng/divider';
import { NotificationService } from '../../service/notification.service';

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
  createdDate?: string; // from BaseEntity auditing
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DrawerModule,
    SidebarComponent,
    PopoverModule,
    BadgeModule,
    DividerModule,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  visibleDrawer = false;
  isMobile = false;
  currentDateTime = new Date();

  // ⬇️ reference the <p-popover #notifPopover> in the template
  @ViewChild('notifPopover') notifPopover!: Popover;

  notifications: NotificationItem[] = [];
  loading = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router,
    private notifService: NotificationService
  ) {}

  ngOnInit() {
  if (isPlatformBrowser(this.platformId)) {
    this.checkIfMobile();
    window.addEventListener('resize', this.checkIfMobile.bind(this));

    // 🔌 live SSE
    this.notifService.connect((ev) => {
      if (ev.event === 'created') {
        // prepend newest
        if (ev.notification) {
          this.notifications = [ev.notification, ...this.notifications].slice(0, 100);
        }
      } else if (ev.event === 'updated') {
        if (ev.notification) {
          const i = this.notifications.findIndex(n => n.id === ev.notification!.id);
          if (i >= 0) this.notifications[i] = ev.notification!;
        }
      } else if (ev.event === 'badge') {
        // you can store ev.unreadCount if you prefer server source of truth
        // here we let the local list drive the badge, but you can also:
        // this._unreadCountFromServer = ev.unreadCount ?? 0;
      }
      // keepalive/hello: no-op
    });
  }
  setInterval(() => (this.currentDateTime = new Date()), 1000);
}

  @HostListener('window:resize')
  checkIfMobile() {
    this.isMobile = isPlatformBrowser(this.platformId)
      ? window.innerWidth <= 1024
      : false;
  }

  toggleDrawer() {
    this.visibleDrawer = !this.visibleDrawer;
  }

  get hideTimeWrapper(): boolean {
    return this.router.url === '/dashboard';
  }

  get unreadCount(): number {
    return this.notifications.filter((n) => n.status === 'UNREAD').length;
  }

  async openNotifPanel(event: Event) {
    await this.loadNotifications();
    this.notifPopover.toggle(event);
  }

  async loadNotifications() {
    this.loading = true;
    try {
      // in case the service returns undefined | any[], coalesce and cast
      const res = await this.notifService.fetchLatestForCurrentEtablissement();
      this.notifications = (res ?? []) as NotificationItem[];
    } catch {
      this.notifications = [];
    } finally {
      this.loading = false;
    }
  }
ngOnDestroy() {
  this.notifService.disconnect();
  if (isPlatformBrowser(this.platformId)) {
    window.removeEventListener('resize', this.checkIfMobile.bind(this));
  }
}
  iconFor(type: NotificationType): string {
    switch (type) {
      case 'RECEIVED':
        return 'pi-bell';
      case 'MODIFIED':
        return 'pi-pencil';
      case 'CANCELED':
        return 'pi-times';
      default:
        return 'pi-bell';
    }
  }

  async markAllAsRead(e: Event) {
    e.stopPropagation();
    try {
      await this.notifService.markAllAsRead();
      this.notifications = this.notifications.map((n) => ({ ...n, status: 'READ' }));
    } catch {
      // no-op
    }
  }

  async onOpenNotification(n: NotificationItem, e: Event) {
    e.stopPropagation();

    // optimistic read
    if (n.status === 'UNREAD') {
      n.status = 'READ';
      console.log(n)
      this.notifService.markAsRead(n.id).catch(() => {
        n.status = 'UNREAD';
      });
    }

    // Navigate to Agenda → Ajouter (with highlight)
    this.router.navigate(['/agenda/ajouter'], {
      queryParams: { highlight: `reservation:${n.reservationId}` },
    });

    this.notifPopover.hide();
  }
}
