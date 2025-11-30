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
  currentDateTime = new Date();
  etablissementNom = '';
  responsablePrenom = '';
  responsableNom = '';

  waitingCount = 0;
  reservationsTodayCount = 0;

  /** First upcoming rez today (for header time) */
  next: NextReservationDto | null = null;
  /** All reservations at the same next start time */
  nextBlock: NextReservationDto[] = [];

  isRestaurant: boolean | undefined;

  constructor(
    private etabService: EtablissementService,
    private categoryService: CategoryService,
    private restaurantService: RestaurantService,
    private reservations: ReservationService
  ) {}

  ngOnInit(): void {
    this.etabService.getCurrentEtablissement().subscribe({
      next: (data) => {
        this.etablissementNom = data.nom ?? '';
        this.responsablePrenom = data.prenomResponsable ?? '';
        this.responsableNom = data.nomResponsable ?? '';
      },
      error: (err) => console.error('[Dashboard] etablissement load error', err),
    });

    this.loadMetrics();
    this.loadBusinessType();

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
      error: () => { this.isRestaurant = false; }
    });
  }

  private loadMetrics(): void {
    this.reservations.metricsToday().subscribe({
      next: (m: DashboardMetricsDto) => {
        this.waitingCount = m.waitingCount ?? 0;
        this.reservationsTodayCount = m.reservationsTodayCount ?? 0;
        this.next = m.next ?? null;
        this.nextBlock = Array.isArray(m.nextBlock) ? m.nextBlock : [];
      },
      error: (err) => {
        console.error('[Dashboard] metrics load error', err);
        this.waitingCount = 0;
        this.reservationsTodayCount = 0;
        this.next = null;
        this.nextBlock = [];
      },
    });
  }

  // --------- helpers for template ---------
  get hasNext(): boolean {
    return !!this.next;
  }
  get nextTime(): string {
    if (!this.next?.heureDebut) return '—';
    return this.next.heureDebut.slice(0, 5);
  }
  get nextPrestation(): string {
    return this.next?.prestationNom ?? '—';
  }
  get nextClient(): string {
    if (!this.next) return '';
    const p = this.next.clientPrenom ?? '';
    const n = this.next.clientNom ?? '';
    return [p, n].filter(Boolean).join(' ');
  }
}
