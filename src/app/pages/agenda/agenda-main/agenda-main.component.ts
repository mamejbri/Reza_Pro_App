import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';

import { AgendaDayViewComponent } from './agenda-day-view/agenda-day-view.component';
import { AgendaWeekViewComponent } from './agenda-week-view/agenda-week-view.component';

import { Option } from '../../../model/option.model';
import { ReservationListItem } from '../../../model/reservation.model';
import { CollaborateurService } from '../../../service/collaborateur.service';
import { Page, ReservationService } from '../../../service/reservation.service';

interface EventItem {
  title: string;
  start: string;
  end: string;
  extendedProps?: any;
}
interface Collaborator {
  id: number;
  name: string;
  events: EventItem[];
}

@Component({
  selector: 'app-agenda-main',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    Dialog, ButtonModule, DatePicker,
    MultiSelectModule,
    AgendaDayViewComponent, AgendaWeekViewComponent
  ],
  templateUrl: './agenda-main.component.html',
  styleUrls: ['./agenda-main.component.scss']
})
export class AgendaMainComponent implements OnInit {
  visible = false;
  selectedDate: Date = new Date();
  viewMode: 'day' | 'week' = 'day';

  selectedCollaboratorIndex = 0;
  selectedCollaboratorIdsDay: number[] = [];
  selectedCollaboratorIdsWeek: number[] = [];

  collaborators: Collaborator[] = [];
  private readonly SINGLE_CAL_ID = -1;

  private lastDaySelectionSig = '';

  constructor(
    private reservationService: ReservationService,
    private collaborateurService: CollaborateurService
  ) {}

  ngOnInit(): void {
    this.loadCollaboratorsAndEvents();
  }

  showDialog(): void { this.visible = true; }
  onDateSelected(): void { this.visible = false; this.loadCollaboratorsAndEvents(); }

  onCollaboratorChange(): void {
    const sel = this.collaborators[this.selectedCollaboratorIndex];
    this.selectedCollaboratorIdsDay = sel ? [sel.id] : [];
  }

  switchToDayView(): void {
    this.viewMode = 'day';
    if (this.selectedCollaboratorIndex < 0 || this.selectedCollaboratorIndex >= this.collaborators.length) {
      this.selectedCollaboratorIndex = 0;
    }
    if (!this.selectedCollaboratorIdsDay?.length) {
      const sel = this.collaborators[this.selectedCollaboratorIndex];
      this.selectedCollaboratorIdsDay = sel ? [sel.id] : [];
    }
    const { from, to } = this.getRangeForCurrentView();
    this.loadReservations(from, to);
  }

  switchToWeekView(): void {
    this.viewMode = 'week';
    if (!this.selectedCollaboratorIdsWeek?.length) {
      this.selectedCollaboratorIdsWeek = this.collaborators.slice(0, 4).map(c => c.id);
    } else if (this.selectedCollaboratorIdsWeek.length > 4) {
      this.selectedCollaboratorIdsWeek = this.selectedCollaboratorIdsWeek.slice(0, 4);
    }
  }

  onDayCollaboratorsChange(ids: number[]): void {
    const allowed = new Set<number>();
    for (const c of this.collaborators) {
      if (ids.includes(c.id)) {
        allowed.add(c.id);
        if (allowed.size === 4) break;
      }
    }
    this.selectedCollaboratorIdsDay = Array.from(allowed);
    const sig = this.selectedCollaboratorIdsDay.join(',');
    if (sig === this.lastDaySelectionSig) return;
    this.lastDaySelectionSig = sig;

    const { from, to } = this.getRangeForCurrentView();
    this.loadReservations(from, to);
  }

  getStartOfWeek(date: Date): Date {
    const day = date.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const start = new Date(date);
    start.setDate(date.getDate() + diff);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  getEndOfWeek(start: Date): Date {
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return end;
  }
  private toIsoDate(d: Date): string {
    const dt = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    return dt.toISOString().slice(0, 10);
  }

  /** ✅ Uses OLD endpoint: /collaborateurs/options */
  private loadCollaboratorsAndEvents(): void {
    const applyOptions = (opts: Option[] | null) => {
      const prevIdx = this.selectedCollaboratorIndex;
      const prevDayIds = [...this.selectedCollaboratorIdsDay];
      const prevWeekIds = [...this.selectedCollaboratorIdsWeek];

      const fromOptions = (opts ?? []).map<Collaborator>(o => ({
        id: o.id!, name: o.label!, events: []
      }));

      this.collaborators = fromOptions.length > 0
        ? fromOptions
        : [{ id: this.SINGLE_CAL_ID, name: 'Agenda', events: [] }];

      const safeIdx = prevIdx >= 0 && prevIdx < this.collaborators.length ? prevIdx : 0;
      this.selectedCollaboratorIndex = safeIdx;

      const fromPrevIds = prevDayIds.filter(id => this.collaborators.some(c => c.id === id));
      this.selectedCollaboratorIdsDay = fromPrevIds.length
        ? fromPrevIds.slice(0, 4)
        : [this.collaborators[safeIdx].id];

      const validIds = new Set(this.collaborators.map(c => c.id));
      let weekIds = prevWeekIds.filter(id => validIds.has(id));
      if (!weekIds.length) weekIds = this.collaborators.slice(0, 4).map(c => c.id);
      if (weekIds.length > 4) weekIds = weekIds.slice(0, 4);
      this.selectedCollaboratorIdsWeek = weekIds;

      const { from, to } = this.getRangeForCurrentView();
      this.loadReservations(from, to);
    };

    this.collaborateurService.optionsAgenda(undefined, 200).subscribe({
      next: (opts) => applyOptions(opts || []),
      error: () => applyOptions(null)
    });
  }

  private getRangeForCurrentView(): { from: string; to: string } {
    if (this.viewMode === 'day') {
      const d = new Date(this.selectedDate);
      return { from: this.toIsoDate(d), to: this.toIsoDate(d) };
    }
    const start = this.getStartOfWeek(this.selectedDate);
    const end = this.getEndOfWeek(start);
    return { from: this.toIsoDate(start), to: this.toIsoDate(end) };
  }

  private loadReservations(from: string, to: string): void {
    this.reservationService
      .listMine(0, 1000, 'dateReservation,asc', from, to, undefined)
      .subscribe({
        next: (pg: Page<ReservationListItem>) => {
          const items = pg?.content ?? [];
          this.mapReservationsToCollaborators(items);
        },
        error: () => {
          this.collaborators = this.collaborators.map(c => ({ ...c, events: [] }));
        }
      });
  }

  private mapReservationsToCollaborators(items: ReservationListItem[]): void {
    const singleMode = this.collaborators.length === 1 && this.collaborators[0].id === this.SINGLE_CAL_ID;
    if (singleMode) {
      const allEvents = items.map((r) => this.toEvent(r)).filter((e): e is EventItem => !!e);
      this.collaborators = [{
        id: this.SINGLE_CAL_ID,
        name: this.collaborators[0].name,
        events: this.markConflicts(allEvents)
      }];
      return;
    }

    const UNASSIGNED_ID = -9999;
    const byId = new Map<number, Collaborator>();
    this.collaborators.forEach(c => byId.set(c.id, { ...c, events: [] }));
    byId.set(UNASSIGNED_ID, { id: UNASSIGNED_ID, name: 'Sans collaborateur', events: [] });

    for (const r of items) {
      const collabId = this.getCollaboratorId(r);
      const key = (collabId != null && byId.has(collabId)) ? collabId : UNASSIGNED_ID;
      const evt = this.toEvent(r);
      if (evt) byId.get(key)!.events.push(evt);
    }

    const ordered: Collaborator[] = [];
    for (const c of this.collaborators) {
      const bucket = byId.get(c.id)!;
      bucket.events = this.markConflicts(bucket.events);
      ordered.push(bucket);
    }
    const unassigned = byId.get(UNASSIGNED_ID)!;
    if (unassigned.events.length) {
      unassigned.events = this.markConflicts(unassigned.events);
      ordered.push(unassigned);
    }

    this.collaborators = ordered;
  }

  private markConflicts(events: EventItem[]): EventItem[] {
    if (events.length <= 1) return events;
    const arr = events.map(e => ({ ...e, extendedProps: { ...(e.extendedProps || {}) } }));
    arr.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
    let prevEnd = new Date(arr[0].end).getTime();
    for (let i = 1; i < arr.length; i++) {
      const curStart = new Date(arr[i].start).getTime();
      if (curStart < prevEnd) {
        arr[i].extendedProps.conflict = true;
        arr[i - 1].extendedProps.conflict = true;
      }
      prevEnd = Math.max(prevEnd, new Date(arr[i].end).getTime());
    }
    return arr;
  }

  private getCollaboratorId(r: any): number | undefined {
    return r?.collaborateurId ?? r?.collaboratorId ?? r?.employeId ?? r?.staffId ?? undefined;
  }
  private collaboratorNameById(id?: number): string | undefined {
    if (id == null) return undefined;
    return this.collaborators.find(c => c.id === id)?.name;
  }
  private makeTitle(r: any): string {
    const parts = [
      r?.prestationNom,
      [r?.clientNom, r?.clientPrenom].filter(Boolean).join(' ')
    ].filter(Boolean);
    return parts.join(' — ');
  }

  private toEvent(r: ReservationListItem): EventItem | null {
    const date = (r as any).dateReservation as string | undefined;
    const hStart = (r as any).heureDebut as string | undefined;
    const hEnd   = (r as any).heureFin as string | undefined;
    if (!date || !hStart) return null;

    const startHms = this.toHms(hStart);
    const start = `${date}T${startHms}`;

    const durationMinRaw = (r as any).prestationDurationMinutes ?? (r as any).durationMinutes ?? 30;
    const durationMin = Number.isFinite(+durationMinRaw) ? +durationMinRaw : 30;
    const end = hEnd ? `${date}T${this.toHms(hEnd)}` : this.addMinutesIso(start, durationMin);

    const collabId = this.getCollaboratorId(r);

    const ep = {
      reservationId: (r as any).id,
      dateReservation: date,
      heureDebut: startHms,
      heureFin: hEnd ? this.toHms(hEnd) : undefined,
      durationMinutes: durationMin,
      statut: (r as any).statut,
      prestationNom: (r as any).prestationNom,
      clientNom: (r as any).clientNom,
      clientPrenom: (r as any).clientPrenom,
      clientPhone: (r as any).clientNumeroTelephone ?? (r as any).clientTelephone ?? (r as any).clientPhone,
      collaborateurId: collabId,
      collaborateurName: this.collaboratorNameById(collabId)
    };

    const evt: EventItem = { title: this.makeTitle(r), start, end, extendedProps: ep };

    if (new Date(evt.end).getTime() <= new Date(evt.start).getTime()) {
      evt.end = this.addMinutesIso(evt.start, 30);
    }
    return evt;
  }

  private toHms(t?: string): string {
    if (!t) return '00:00:00';
    const s = t.trim();
    const m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!m) return s.length === 8 ? s : (s.length === 5 ? `${s}:00` : '00:00:00');
    const hh = m[1].padStart(2, '0'); const mm = m[2]; const ss = m[3] ?? '00';
    return `${hh}:${mm}:${ss}`;
  }
  private addMinutesIso(startIso: string, minutes: number): string {
    if (!minutes) return startIso;
    const d = new Date(startIso);
    d.setMinutes(d.getMinutes() + minutes);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const HH = String(d.getHours()).padStart(2, '0');
    const MM = String(d.getMinutes()).padStart(2, '0');
    const SS = String(d.getSeconds()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T${HH}:${MM}:${SS}`;
  }
}
