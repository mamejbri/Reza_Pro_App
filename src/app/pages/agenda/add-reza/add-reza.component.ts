import { Component, Input } from '@angular/core';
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
import { ReservationService, BookingOptionsDto, Page } from '../../../service/reservation.service';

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
  @Input() etablissementId!: number;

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

  // dynamic booking options
  isRestaurant = false;
  bookingOptions?: BookingOptionsDto;

  // dropdown options
  clients: Option[] = [];
  prestations: Option[] = [];

  // form
  dateModel: Date | null = null;
  form: ReservationRequest & { partySize?: number; note?: string } = {
  clientId: 0,
  prestationId: null,
  dateReservation: '',
  heureDebut: '',
  heureFin: null,
  statut: 'PENDING',
  partySize: 0,
  note: ''
};

  constructor(
    private reservationService: ReservationService,
    private confirmation: ConfirmationService,
    private clientsService: ClientsService,
    private prestationsService: PrestationService
  ) {}

  ngOnInit(): void {
    this.refreshClientOptions();
    this.refreshPrestationOptions();
    this.load();
    this.loadBookingOptionsForDialog();

  }

  // ---------- Options ----------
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

  // ---------- List ----------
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
    .listMine(this.page, this.size, this.sort, this.toIsoDate(this.fromDate), this.toIsoDate(this.toDate), this.statut)
    .subscribe({
      next: (pg) => {
        console.log('Reservations page (normalized):', pg); // <— handy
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

  nextPage(): void { if (this.pageData && this.page < this.pageData.totalPages - 1) { this.page++; this.load(); } }
  prevPage(): void { if (this.page > 0) { this.page--; this.load(); } }

  // ---------- Dialog ----------
  openNew(): void {
    this.editingId = undefined;

    this.form = {
      clientId: 0,
      prestationId: null,
      dateReservation: '',
      heureDebut: '',
      heureFin: null,
      statut: 'PENDING',
      partySize: 0,
      note: ''                                // <----

    };
    this.dateModel = null;

    this.refreshClientOptions();
    this.refreshPrestationOptions();
    this.showDialog = true;
  }

  private loadBookingOptionsForDialog(): void {
  const onLoaded = (opts: BookingOptionsDto | null) => {
    if (!opts) { this.isRestaurant = false; return; }

    const rawType =
      (opts as any).businessType ??
      (opts as any).business_type ??
      (opts as any).type ?? '';

    this.isRestaurant = String(rawType).toUpperCase() === 'RESTAURANT';
    this.bookingOptions = opts;

    // <-- fallback etablissementId when parent didn't pass one
    if (!this.etablissementId && opts.etablissementId) {
      this.etablissementId = opts.etablissementId;
    }

    if (opts.prestations?.length) {
      this.prestations = opts.prestations.map(p => ({ id: p.id, label: p.name }));
    }
  };

  if (this.etablissementId) {
    this.reservationService.getBookingOptions(this.etablissementId).subscribe({
      next: (opts) => onLoaded(opts),
      error: () => this.reservationService.getBookingOptionsMine().subscribe({
        next: (opts) => onLoaded(opts),
        error: () => onLoaded(null)
      })
    });
  } else {
    this.reservationService.getBookingOptionsMine().subscribe({
      next: (opts) => onLoaded(opts),
      error: () => onLoaded(null)
    });
  }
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
      prestationId: item.prestationId ?? null,
      dateReservation: item.dateReservation,
      heureDebut: item.heureDebut,
      heureFin: item.heureFin,
      statut: item.statut,
      partySize: item.partySize
    };
    this.dateModel = this.parseIsoDateToLocal(item.dateReservation);

    this.refreshClientOptions();
    this.refreshPrestationOptions();
    this.loadBookingOptionsForDialog();
    this.showDialog = true;
  }

  // ---------- Save / Delete ----------
  save(): void {
    if (!this.form.clientId || !this.form.statut) {
      alert('Veuillez sélectionner un client et un statut.');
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

    if (this.isRestaurant) {
      if (!this.form.partySize || this.form.partySize < 1) {
        alert('Veuillez saisir le nombre de couverts.');
        return;
      }
    } else {
      if (!this.form.prestationId) {
        alert('Veuillez sélectionner une prestation.');
        return;
      }
    }

   const dateIso = this.formatDateToIso(this.dateModel);

  if (this.editingId) {
    const legacyBody: ReservationRequest = {
      clientId: this.form.clientId,
      prestationId: this.isRestaurant ? null : this.form.prestationId!,
      dateReservation: dateIso,
      heureDebut: this.form.heureDebut,
      heureFin: this.form.heureFin,
      statut: this.form.statut,
      partySize: this.form.partySize,
    };
    this.reservationService.update(this.editingId, legacyBody).subscribe({
      next: () => { this.showDialog = false; this.load(); },
      error: () => alert('Erreur lors de la sauvegarde.')
    });
  } else {
    const etabId = this.etablissementId || this.bookingOptions?.etablissementId;
    //if (!etabId) { alert('Établissement introuvable'); return; }  // guard

    this.reservationService.createFlex({
      etablissementId: etabId,
      clientId: this.form.clientId,                               // <---- now sent
      date: dateIso,
      time: this.form.heureDebut,
      note: this.form.note || undefined,                          // <---- note
      prestationId: this.isRestaurant ? undefined : this.form.prestationId!,
      partySize: this.isRestaurant ? this.form.partySize : undefined
    }).subscribe({
      next: () => { this.showDialog = false; this.load(); },
      error: () => alert('Erreur lors de la création.')
    });
  }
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
      error: (err) => { console.error('Delete failed', err); alert('Erreur lors de la suppression'); },
    });
  }
}
