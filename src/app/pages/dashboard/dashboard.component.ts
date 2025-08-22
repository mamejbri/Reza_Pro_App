import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { EtablissementService } from '../../service/etablissement.service';
import {
  ReservationService,
  DashboardMetricsDto,
  NextReservationDto,
  BookingOptionsDto,
} from '../../service/reservation.service';
import { CategoryService } from '../../service/category.service';
import { RestaurantService } from '../../service/restaurant.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  // Header
  currentDateTime = new Date();
  etablissementNom = '';
  responsablePrenom = '';
  responsableNom = '';

  // Metrics
  waitingCount = 0;
  reservationsTodayCount = 0;
  next: NextReservationDto | null = null;
  isRestaurant: boolean | undefined;

  constructor(
    private etabService: EtablissementService,
        private categoryService: CategoryService,
        private restaurantService: RestaurantService,
        private reservations: ReservationService
  ) {}

  ngOnInit(): void {
    // Header data
    this.etabService.getCurrentEtablissement().subscribe({
      next: (data) => {
        this.etablissementNom = data.nom ?? '';
        this.responsablePrenom = data.prenomResponsable ?? '';
        this.responsableNom = data.nomResponsable ?? '';
      },
      error: (err) => console.error('[Dashboard] etablissement load error', err),
    });

    // Dashboard metrics (waitlist, today count, next)
    this.loadMetrics();
    this.loadBusinessType();
    // update clock
    setInterval(() => (this.currentDateTime = new Date()), 1000);
  }
private loadBusinessType(): void {
    this.reservations.getBookingOptionsMine().subscribe({
      next: (opts: BookingOptionsDto) => {
        const raw =
          (opts as any)?.businessType ??
          (opts as any)?.business_type ??
          (opts as any)?.type ?? '';
        this.isRestaurant = String(raw).toUpperCase() === 'RESTAURANT';
      },
      error: (err) => {
        console.error('[Sidebar] booking-options mine failed', err);
        // If we can’t detect, default to non-restaurant (show Parametre Agenda)
        this.isRestaurant = false;
      }
    });
  }
  private loadMetrics(): void {
    this.reservations.metricsToday().subscribe({
      next: (m: DashboardMetricsDto) => {
        this.waitingCount = m.waitingCount ?? 0;
        this.reservationsTodayCount = m.reservationsTodayCount ?? 0;

        if (m.next) {
          this.next = m.next;
        } else {
          // Fallback to closest reservation of today (even if already started)
          this.reservations.closestToday().subscribe({
            next: (c) => { this.next = c; },
            error: () => { this.next = null; }
          });
        }
      },
      error: (err) => {
        console.error('[Dashboard] metrics load error', err);
        this.waitingCount = 0;
        this.reservationsTodayCount = 0;
        this.next = null;
      },
    });
  }

  // --------- helpers for template ---------
  get hasNext(): boolean {
    return !!this.next;
  }

  /** 'HH:mm' from 'HH:mm[:ss]' */
  get nextTime(): string {
    if (!this.next?.heureDebut) return '—';
    return this.next.heureDebut.slice(0, 5);
  }

  /** e.g. "Prénom Nom" or empty string */
  get nextClient(): string {
    if (!this.next) return '';
    const p = this.next.clientPrenom ?? '';
    const n = this.next.clientNom ?? '';
    return [p, n].filter(Boolean).join(' ');
  }

  /** prestation name or '—' */
  get nextPrestation(): string {
    return this.next?.prestationNom ?? '—';
  }
}
