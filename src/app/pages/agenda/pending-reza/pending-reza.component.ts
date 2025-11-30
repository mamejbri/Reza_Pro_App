import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { Page, ReservationService } from '../../../service/reservation.service';
import { ReservationListItem } from '../../../model/reservation.model';

type PendingItem = {
  id: number;
  client: string;
  collaborateur?: string;
  date: string;     // YYYY-MM-DD
  time: string;     // HH:mm[:ss]
  durationMin?: number | null;
  prestation?: string | null;
};

@Component({
  selector: 'app-pending-reza',
  standalone: true,
  imports: [CommonModule, ButtonModule, DatePipe],
  templateUrl: './pending-reza.component.html',
  styleUrls: ['./pending-reza.component.scss']
})
export class PendingRezaComponent implements OnInit {
  loading = false;
  items: PendingItem[] = [];
  workingId: number | null = null; // disable buttons while calling
  isRestaurant: boolean = false;

  constructor(private reservationService: ReservationService) {}

  ngOnInit(): void {
    this.loadPending();
  }

  loadPending(): void {
    this.loading = true;
    // page=0, size=500, sort asc
    this.reservationService.listPendingMine(0, 500, 'dateReservation,asc').subscribe({
      next: (page: Page<ReservationListItem>) => {
        const content = page?.content ?? [];
        this.items = content.map(r => {
          const id = (r as any).id as number;
          const client = [r.clientNom, r.clientPrenom].filter(Boolean).join(' ') || 'Client';
          const collaborateur = (r as any).collaborateurNom ?? undefined;
          const date = r.dateReservation;
          const time = (r.heureDebut ?? '00:00').toString();
          const durationMin =
            (r as any).prestationDurationMinutes ??
            this.diffMinutes(r.heureDebut ?? undefined, r.heureFin ?? undefined);
          const prestation = (r as any).prestationNom ?? null;
          const raw =
          (page as any)?.businessType ??
          (page as any)?.business_type ??
          (page as any)?.type ?? '';
        this.isRestaurant = String(raw).toUpperCase() === 'RESTAURANT';
          return { id, client, collaborateur, date, time, durationMin, prestation };
        });
      },
      error: err => {
        console.error('[PendingReza] list pending error', err);
        this.items = [];
      },
      complete: () => (this.loading = false)
    });
  }

  accept(item: PendingItem): void {
    if (this.workingId) return;
    this.workingId = item.id;
    this.reservationService.acceptReservation(item.id).subscribe({
      next: () => this.loadPending(),
      error: err => console.error('[PendingReza] accept error', err),
      complete: () => (this.workingId = null)
    });
  }

  reject(item: PendingItem): void {
    if (this.workingId) return;
    this.workingId = item.id;
    this.reservationService.refuseReservation(item.id).subscribe({
      next: () => this.loadPending(),
      error: err => console.error('[PendingReza] reject error', err),
      complete: () => (this.workingId = null)
    });
  }

  trackById = (_: number, it: PendingItem) => it.id;

  private diffMinutes(h1?: string | null, h2?: string | null): number | null {
    if (!h1 || !h2) return null;
    const [H1, M1] = h1.split(':').map(Number);
    const [H2, M2] = h2.split(':').map(Number);
    return (H2 * 60 + M2) - (H1 * 60 + M1);
  }
}
