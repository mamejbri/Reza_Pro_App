import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmationService } from 'primeng/api';

import { ReservationListItem, StatutReservation, ReservationRequest } from '../../../model/reservation.model';
import { Page } from '../../../service/prestation-categorie.service';
import { ReservationService } from '../../../service/reservation.service';

import { ClientsService } from '../../../service/client.service';
import { PrestationService } from '../../../service/prestation.service';
import { Option } from '../../../model/option.model';

@Component({
  selector: 'app-add-reza',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    ButtonModule, DialogModule, ConfirmDialog,
    DropdownModule, InputTextModule, CalendarModule
  ],
  templateUrl: './add-reza.component.html',
  styleUrls: ['./add-reza.component.scss'],
  providers: [ConfirmationService],
})
export class AddRezaComponent {
  // list state
  loading = false;
  errorMsg = '';
  pageData?: Page<ReservationListItem>;
  items: ReservationListItem[] = [];

  // paging
  page = 0;
  size = 10;
  sort = 'dateReservation,desc';

  // filters
  fromDate?: Date;
  toDate?: Date;
  statut?: StatutReservation;

  // dialog
  showDialog = false;
  editingId?: number;

  // dropdown options (fetched from backend)
  clients: Option[] = [];
  prestations: Option[] = [];

  // form (date uses a Date model for p-calendar)
  dateModel: Date | null = null;
  form: ReservationRequest = {
    clientId: 0,
    prestationId: 0,
    dateReservation: '',
    heureDebut: '',
    heureFin: null,
    statut: 'PENDING'
  };

  constructor(
    private reservationService: ReservationService,
    private confirmation: ConfirmationService,
    private clientsService: ClientsService,
    private prestationsService: PrestationService
  ) {}

  ngOnInit(): void {
    // prefetch options for dialog dropdowns
    this.refreshClientOptions();
    this.refreshPrestationOptions();
    // load initial reservation list
    this.load();
  }

  // ---------- Options (clients / prestations) ----------
  refreshClientOptions(q?: string): void {
    this.clientsService.options(q).subscribe({
      next: (opts) => (this.clients = opts || []),
      error: (err) => console.error('client options failed', err),
    });
  }

  refreshPrestationOptions(q?: string): void {
    this.prestationsService.options(q).subscribe({
      next: (opts) => (this.prestations = opts || []),
      error: (err) => console.error('prestation options failed', err),
    });
  }

  // ---------- List load ----------
  private toIsoDate(d?: Date): string | undefined {
    return d
      ? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
          .toISOString()
          .slice(0, 10)
      : undefined;
  }

  load(): void {
    this.loading = true;
    this.errorMsg = '';
    this.reservationService
      .listMine(
        this.page,
        this.size,
        this.sort,
        this.toIsoDate(this.fromDate),
        this.toIsoDate(this.toDate),
        this.statut
      )
      .subscribe({
        next: (pg) => {
          this.pageData = pg;
          this.items = pg.content ?? [];
          this.loading = false;
        },
        error: (err) => {
          this.errorMsg = 'Impossible de charger les réservations.';
          console.error(err);
          this.loading = false;
        },
      });
  }

  // ---------- Pagination ----------
  nextPage(): void {
    if (this.pageData && this.page < this.pageData.totalPages - 1) {
      this.page++;
      this.load();
    }
  }
  prevPage(): void {
    if (this.page > 0) {
      this.page--;
      this.load();
    }
  }

  // ---------- Dialog open/edit ----------
  openNew(): void {
    this.editingId = undefined;
    this.form = {
      clientId: 0,
      prestationId: 0,
      dateReservation: '',
      heureDebut: '',
      heureFin: null,
      statut: 'PENDING',
    };
    this.dateModel = null;

    // refresh options so user sees up-to-date lists
    this.refreshClientOptions();
    this.refreshPrestationOptions();

    this.showDialog = true;
  }

  private parseIsoDateToLocal(iso: string): Date | null {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map((n) => parseInt(n, 10));
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }

  private formatDateToIso(d: Date): string {
    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  edit(item: ReservationListItem): void {
    this.editingId = item.id;
    this.form = {
      clientId: item.clientId,
      prestationId: item.prestationId,
      dateReservation: item.dateReservation,
      heureDebut: item.heureDebut,
      heureFin: item.heureFin,
      statut: item.statut,
    };
    this.dateModel = this.parseIsoDateToLocal(item.dateReservation);

    // ensure dropdowns are filled
    this.refreshClientOptions();
    this.refreshPrestationOptions();

    this.showDialog = true;
  }

  // ---------- Save / Delete ----------
  save(): void {
    if (!this.form.clientId || !this.form.prestationId || !this.form.statut) {
      alert('Veuillez sélectionner un client, une prestation et un statut.');
      return;
    }
    if (!this.dateModel) {
      alert('Veuillez sélectionner une date.');
      return;
    }
    if (!this.form.heureDebut) {
      alert('Veuillez sélectionner une heure de début.');
      return;
    }

    this.form.dateReservation = this.formatDateToIso(this.dateModel);

    const obs = this.editingId
      ? this.reservationService.update(this.editingId, { ...this.form })
      : this.reservationService.create({ ...this.form });

    obs.subscribe({
      next: () => {
        this.showDialog = false;
        this.load();
      },
      error: (err) => {
        console.error('Save failed', err);
        alert('Erreur lors de la sauvegarde.');
      },
    });
  }

  confirmDelete(item: ReservationListItem): void {
    this.confirmation.confirm({
      header: 'Supprimer la réservation',
      message: `Voulez-vous supprimer la réservation #${item.id} ?`,
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      accept: () => this.delete(item.id),
    });
  }

  private delete(id: number): void {
    this.reservationService.delete(id).subscribe({
      next: () => this.load(),
      error: (err) => {
        console.error('Delete failed', err);
        alert('Erreur lors de la suppression');
      },
    });
  }
}
