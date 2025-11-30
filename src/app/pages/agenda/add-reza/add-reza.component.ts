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
import { CollaborateurService } from '../../../service/collaborateur.service';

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
  collaborators: Option[] = [];

  // loading state for collaborators
  loadingCollaborators = false;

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
    note: '',
    collaborateurId: null,
    source: ''
  };

  private readonly BLOCKING: StatutReservation[] = ['PENDING', 'CONFIRMED'];
  private prestDurationById: Record<number, number> = {}; // prestationId -> durationMinutes

  constructor(
    private reservationService: ReservationService,
    private confirmation: ConfirmationService,
    private clientsService: ClientsService,
    private prestationsService: PrestationService,
    private collabService: CollaborateurService
  ) {}

  ngOnInit(): void {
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

  // ✅ Fetch collaborators filtered by (etabId + prestationId)
 private refreshCollaborateurOptions(q?: string): void {
  if (!this.form?.prestationId) { this.collaborators = []; return; }
  this.loadingCollaborators = true;
  this.collabService.optionsByPrestation(this.form.prestationId, q, 200).subscribe({
    next: (opts) => { this.collaborators = opts || []; this.loadingCollaborators = false; },
    error: () => { this.collaborators = []; this.loadingCollaborators = false; }
  });
}

// 🔁 When user changes prestation: clear + load via NEW endpoint
onPrestationChange(prestationId: number | null): void {
  this.form.prestationId = prestationId ?? null;
  this.form.collaborateurId = null;
  this.collaborators = [];
  if (this.form.prestationId) this.refreshCollaborateurOptions();
}

  // ---------- List ----------
  private toIsoDate(d?: Date): string | undefined {
    return d
      ? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10)
      : undefined;
  }

  load(): void {
    this.loading = true;
    this.errorMsg = '';
    this.reservationService
      .listMine(this.page, this.size, this.sort, this.toIsoDate(this.fromDate), this.toIsoDate(this.toDate), this.statut)
      .subscribe({
        next: (pg) => { this.pageData = pg; this.items = pg.content ?? []; this.loading = false; },
        error: (err) => { this.errorMsg = 'Impossible de charger les réservations.'; console.error(err); this.loading = false; },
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
      note: '',
      collaborateurId: null,
      source: ''
    };
    this.dateModel = null;

    this.refreshClientOptions();
    this.refreshPrestationOptions();
    this.loadBookingOptionsForDialog();

    this.collaborators = []; // will load after prestation selection
    this.loadingCollaborators = false;
    this.showDialog = true;
  }

  private loadBookingOptionsForDialog(): void {
    const onLoaded = (opts: BookingOptionsDto | null) => {
      if (!opts) { this.isRestaurant = false; return; }

      const rawType = (opts as any).businessType ?? (opts as any).business_type ?? (opts as any).type ?? '';
      this.isRestaurant = String(rawType).toUpperCase() === 'RESTAURANT';
      this.bookingOptions = opts;

      if (!this.etablissementId && (opts as any).etablissementId) {
        this.etablissementId = (opts as any).etablissementId;
      }

      // Build prestation dropdown + capture durationMinutes if present
      this.prestations = [];
      this.prestDurationById = {};
      if (opts.prestations?.length) {
        for (const p of opts.prestations) {
          const id = (p as any).id as number;
          const name = (p as any).name ?? (p as any).label ?? '';
          const dur = (p as any).durationMinutes ?? (p as any).duration_minutes;
          if (id != null) {
            this.prestations.push({ id, label: name || `#${id}` });
            if (typeof dur === 'number' && dur > 0) {
              this.prestDurationById[id] = dur;
            }
          }
        }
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
      partySize: item.partySize,
      collaborateurId: item.collaborateurId,
      source: 'DIRECT'
    };
    this.dateModel = this.parseIsoDateToLocal(item.dateReservation);

    this.refreshClientOptions();
    this.refreshPrestationOptions();
    this.loadBookingOptionsForDialog();

    // Preload collaborators if prestation is set
    if (this.form.prestationId) {
      this.refreshCollaborateurOptions();
    } else {
      this.collaborators = [];
    }
    this.showDialog = true;
  }

  // ---------- Overlap helpers ----------
  private toMinutes(hm: string): number {
    const [h, m] = hm.split(':').map((x) => parseInt(x, 10));
    return (h || 0) * 60 + (m || 0);
  }
  private fromMinutes(mins: number): string {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  }
  private addMinutes(hm: string, delta: number): string {
    let v = this.toMinutes(hm) + delta;
    if (v < 0) v = 0;
    if (v > 23 * 60 + 59) v = 23 * 60 + 59;
    return this.fromMinutes(v);
  }
  private computeProposedEnd(): string | null {
    if (this.form.heureFin) return this.form.heureFin;
    if (this.isRestaurant) return null;
    const prestId = this.form.prestationId ?? undefined;
    if (!prestId) return null;
    const dur = this.prestDurationById[prestId];
    if (!dur || !this.form.heureDebut) return null;
    return this.addMinutes(this.form.heureDebut, dur);
  }
  private rangesOverlap(s1: number, e1: number, s2: number, e2: number): boolean {
    return s1 < e2 && s2 < e1;
  }
  private findCollaborateurOverlap(dateIso: string, collabId: number, startHM: string, endHM: string) {
    const sNew = this.toMinutes(startHM);
    const eNew = this.toMinutes(endHM);
    return (this.items || []).find(r => {
      if (!r) return false;
      if (r.id === this.editingId) return false;
      if (r.dateReservation !== dateIso) return false;
      if (!r.collaborateurId || r.collaborateurId !== collabId) return false;
      if (!this.BLOCKING.includes(r.statut as StatutReservation)) return false;
      if (!r.heureDebut || !r.heureFin) return false;
      const sExist = this.toMinutes(r.heureDebut);
      const eExist = this.toMinutes(r.heureFin);
      return this.rangesOverlap(sNew, eExist, sExist, eExist);
    });
  }

  // ---------- Save / Delete ----------
  save(): void {
    if (!this.form.clientId || !this.form.statut) { alert('Veuillez sélectionner un client et un statut.'); return; }
    if (!this.dateModel) { alert('Veuillez sélectionner une date.'); return; }
    if (!this.form.heureDebut) { alert('Veuillez sélectionner une heure de début.'); return; }

    if (this.isRestaurant) {
      if (!this.form.partySize || this.form.partySize < 1) { alert('Veuillez saisir le nombre de couverts.'); return; }
    } else {
      if (!this.form.prestationId) { alert('Veuillez sélectionner une prestation.'); return; }
      if (!this.form.collaborateurId) { alert('Veuillez sélectionner un collaborateur.'); return; }
    }

    const dateIso = this.formatDateToIso(this.dateModel);

    if (!this.isRestaurant && this.form.collaborateurId) {
      const proposedEnd = this.computeProposedEnd();
      if (!proposedEnd) { alert("Durée introuvable pour calculer l'heure de fin. Renseignez 'Heure fin' ou ajoutez une durée à la prestation."); return; }
      const conflict = this.findCollaborateurOverlap(dateIso, this.form.collaborateurId, this.form.heureDebut!, proposedEnd);
      if (conflict) {
        alert(`Chevauchement détecté avec une autre réservation du collaborateur (#${conflict.id}) de ${conflict.heureDebut} à ${conflict.heureFin} le ${conflict.dateReservation}.`);
        return;
      }
      if (!this.form.heureFin) this.form.heureFin = proposedEnd;
    }

    if (this.editingId) {
      const legacyBody: ReservationRequest = {
        clientId: this.form.clientId,
        prestationId: this.isRestaurant ? null : this.form.prestationId!,
        dateReservation: dateIso,
        heureDebut: this.form.heureDebut,
        heureFin: this.form.heureFin,
        statut: this.form.statut,
        partySize: this.form.partySize,
        collaborateurId: this.isRestaurant ? null : this.form.collaborateurId!,
        source: 'DIRECT'
      };
      this.reservationService.update(this.editingId, legacyBody).subscribe({
        next: () => { this.showDialog = false; this.load(); },
        error: () => alert('Erreur lors de la sauvegarde.')
      });
    } else {
      const etabId = this.etablissementId || this.bookingOptions?.etablissementId;
      this.reservationService.createFlex({
        etablissementId: etabId,
        clientId: this.form.clientId,
        date: dateIso,
        time: this.form.heureDebut,
        note: this.form.note || undefined,
        prestationId: this.isRestaurant ? undefined : this.form.prestationId!,
        partySize: this.isRestaurant ? this.form.partySize : undefined,
        collaborateurId: this.isRestaurant ? undefined : this.form.collaborateurId!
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

