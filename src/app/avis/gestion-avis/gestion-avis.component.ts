// src/app/avis/gestion-avis/gestion-avis.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { catchError, of } from 'rxjs';
import { ReservationListItem } from '../../model/reservation.model';
import { AvisService, ReviewSummaryDto, AvisListItem } from '../../service/avis.service';

type ViewAvis = { note: number; date: string; commentaire: string; id: number };

@Component({
  selector: 'app-gestion-avis',
  standalone: true,
  imports: [CommonModule, ButtonModule, DialogModule],
  templateUrl: './gestion-avis.component.html',
  styleUrls: ['./gestion-avis.component.scss'],
})
export class GestionAvisComponent implements OnInit {
  average = 0;
  totalCount = 0;
  avisList: ViewAvis[] = [];

  // Dialog state
  reservationDialog = false;
  reservationLoading = false;
  reservation: ReservationListItem | null = null;

  private avis = inject(AvisService);

  ngOnInit(): void {
    this.avis.getSummary()
      .pipe(catchError(err => of({ average: 0, count: 0 } as ReviewSummaryDto)))
      .subscribe(s => {
        this.average = s?.average ?? 0;
        this.totalCount = s?.count ?? 0;
      });

    this.avis.listForEtablissement()
      .pipe(catchError(err => of([] as AvisListItem[])))
      .subscribe(list => {
        this.avisList = (list || []).map(r => ({
          id: Number(r.id),
          note: Number(r.rating ?? r.note ?? 0),
          date: String(r.createdDate ?? r.date ?? ''),
          commentaire: String(r.contenu ?? r.commentaire ?? ''),
        }));
        if (!this.totalCount) this.totalCount = this.avisList.length;
      });
  }

  openReservation(reservationId: number) {
    this.reservationDialog = true;
    this.reservationLoading = true;
    this.reservation = null;

    this.avis.getReservationForAvis(reservationId).subscribe({
      next: (res) => {
        this.reservation = res;
        this.reservationLoading = false;
      },
      error: () => {
        this.reservationLoading = false;
        this.reservation = null;
      }
    });
  }

  reply(id: number) {
    const message = window.prompt('Votre réponse à cet avis :');
    if (!message) return;
    this.avis.reply(id, message).subscribe({ next: () => this.ngOnInit() });
  }

  contest(id: number) {
    this.avis.contest(id).subscribe({ next: () => this.ngOnInit() });
  }
}
