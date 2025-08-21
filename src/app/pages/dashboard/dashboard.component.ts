import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { EtablissementService } from '../../service/etablissement.service';
import {
  ReservationService,
  DashboardMetricsDto,
  NextReservationDto,
} from '../../service/reservation.service';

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

  constructor(
    private etablissementService: EtablissementService,
    private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    // Header data
    this.etablissementService.getCurrentEtablissement().subscribe({
      next: (data) => {
        this.etablissementNom = data.nom ?? '';
        this.responsablePrenom = data.prenomResponsable ?? '';
        this.responsableNom = data.nomResponsable ?? '';
      },
      error: (err) => console.error('[Dashboard] etablissement load error', err),
    });

    // Dashboard metrics (waitlist, today count, next)
    this.loadMetrics();

    // update clock
    setInterval(() => (this.currentDateTime = new Date()), 1000);
  }

  private loadMetrics(): void {
    this.reservationService.metricsToday().subscribe({
      next: (m: DashboardMetricsDto) => {
        this.waitingCount = m.waitingCount ?? 0;
        this.reservationsTodayCount = m.reservationsTodayCount ?? 0;

        if (m.next) {
          this.next = m.next;
        } else {
          // Fallback to closest reservation of today (even if already started)
          this.reservationService.closestToday().subscribe({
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
