import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../service/auth/auth.service';
import { ReservationService, BookingOptionsDto } from '../../service/reservation.service';

interface SidebarItem {
  label: string;
  icon?: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
  selected = 'dashboard';
  @Output() closeDrawer = new EventEmitter<void>();

  sidebarItems: SidebarItem[] = [];
  isRestaurant = false;

  constructor(
    private router: Router,
    private auth: AuthService,
    private reservations: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadBusinessType();
  }

  private loadBusinessType(): void {
    this.reservations.getBookingOptionsMine().subscribe({
      next: (opts: BookingOptionsDto) => {
        const raw =
          (opts as any)?.businessType ??
          (opts as any)?.business_type ??
          (opts as any)?.type ?? '';
        this.isRestaurant = String(raw).toUpperCase() === 'RESTAURANT';
        this.buildMenu();
      },
      error: (err) => {
        console.error('[Sidebar] booking-options mine failed', err);
        // If we can’t detect, default to non-restaurant (show Parametre Agenda)
        this.isRestaurant = false;
        this.buildMenu();
      }
    });
  }

  private buildMenu(): void {
    const items: SidebarItem[] = [];

    // 1) Dashboard
    items.push({ label: 'Dashboard', icon: 'pi-th-large', route: 'dashboard' });

    // 2) Agenda
    items.push({ label: 'Agenda', icon: 'pi-calendar', route: 'agenda' });

    // 3) Parametre Agenda (only if NOT restaurant)
    if (!this.isRestaurant) {
      items.push({ label: 'Parametre Agenda', icon: 'pi-calendar', route: 'config-agenda' });
    }
 items.push(
      { label: 'Paramètre établissement', icon: 'pi-shop', route: 'establishment' },
      { label: 'SMS & EMAIL', icon: 'pi-comment', route: 'sms-email' },
      { label: 'Clients', icon: 'pi-user', route: 'clients' },
      { label: 'Avis', icon: 'pi-comments', route: 'avis' },
    );
    // 4) Analytics (only if Pro)
    if (this.auth.hasProPlan()) {
      items.push({ label: 'Analytics', icon: 'pi-chart-bar', route: 'analytics' });
    }

    // 5+) The rest
   

    this.sidebarItems = items;
  }

  navigate(route: string) {
    this.selected = route;
    this.router.navigate([route]);
    this.closeDrawer.emit();
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
