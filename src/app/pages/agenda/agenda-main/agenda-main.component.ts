import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';

import { AgendaDayViewComponent } from './agenda-day-view/agenda-day-view.component';
import { AgendaWeekViewComponent } from './agenda-week-view/agenda-week-view.component';

import { Option } from '../../../model/option.model';
import { Page, ReservationListItem } from '../../../model/reservation.model';
import { CollaborateurService } from '../../../service/collaborateur.service';
import { ReservationService } from '../../../service/reservation.service';

interface EventItem {
  title: string;              // shown on calendar
  start: string;              // 'YYYY-MM-DDTHH:mm:ss'
  end: string;                // 'YYYY-MM-DDTHH:mm:ss'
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

  collaborators: Collaborator[] = [];

  constructor(
    private reservationService: ReservationService,
    private collaborateurService: CollaborateurService
  ) {}

  ngOnInit(): void {
    console.log('[AgendaMain] ngOnInit -> load collaborators & events');
    this.loadCollaboratorsAndEvents();
  }

  // UI handlers
  showDialog(): void { this.visible = true; }

  onDateSelected(): void {
    this.visible = false;
    console.log('[AgendaMain] date selected:', this.selectedDate);
    this.loadCollaboratorsAndEvents();
  }

  onCollaboratorChange(): void {
    console.log('[AgendaMain] collaborator changed index:', this.selectedCollaboratorIndex);
  }

  switchToDayView(): void {
    this.viewMode = 'day';
    console.log('[AgendaMain] switchToDayView');
    this.loadCollaboratorsAndEvents();
  }

  switchToWeekView(): void {
    this.viewMode = 'week';
    console.log('[AgendaMain] switchToWeekView');
    this.loadCollaboratorsAndEvents();
  }

  // date helpers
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
    // force UTC midnight to avoid TZ shifts when slicing to YYYY-MM-DD
    const dt = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    return dt.toISOString().slice(0, 10);
  }

  // data loading
  private loadCollaboratorsAndEvents(): void {
    console.log('[AgendaMain] loading collaborators…');

    // IMPORTANT: pass '' (empty string) not undefined, so HttpParams doesn't inject 'undefined' or drop the param
    this.collaborateurService.options('', 200).subscribe({
      next: (opts: Option[]) => {
        console.log('[AgendaMain] collaborators options response:', opts);

        const prevId = this.collaborators[this.selectedCollaboratorIndex]?.id ?? null;

        this.collaborators = (opts ?? []).map(o => ({
          id: o.id!,
          name: o.label!,
          events: []
        }));

        if (this.collaborators.length === 0) {
          this.selectedCollaboratorIndex = 0;
          console.warn('[AgendaMain] no collaborators found');
          return;
        }

        const idx = prevId
          ? this.collaborators.findIndex(c => c.id === prevId)
          : 0;
        this.selectedCollaboratorIndex = idx >= 0 ? idx : 0;

        const { from, to } = this.getRangeForCurrentView();
        this.loadReservations(from, to);
      },
      error: (err: unknown) => {
        console.error('[AgendaMain] collaborators load failed', err);
        this.collaborators = [];
      }
    });
  }

  private getRangeForCurrentView(): { from: string; to: string } {
    if (this.viewMode === 'day') {
      const d = new Date(this.selectedDate);
      const range = { from: this.toIsoDate(d), to: this.toIsoDate(d) };
      console.log('[AgendaMain] day range', range);
      return range;
    }
    const start = this.getStartOfWeek(this.selectedDate);
    const end = this.getEndOfWeek(start);
    const range = { from: this.toIsoDate(start), to: this.toIsoDate(end) };
    console.log('[AgendaMain] week range', range);
    return range;
  }

  private loadReservations(from: string, to: string): void {
    console.log('[AgendaMain] loading reservations…', { from, to });
    this.reservationService
      .listMine(0, 1000, 'dateReservation,asc', from, to, undefined) // omit statut filter
      .subscribe({
        next: (pg: Page<ReservationListItem>) => {
          const items = pg?.content ?? [];
          console.log('[AgendaMain] reservations response items:', items.length);
          this.mapReservationsToCollaborators(items);
        },
        error: (err: unknown) => {
          console.error('[AgendaMain] reservations load failed', err);
          this.collaborators = this.collaborators.map(c => ({ ...c, events: [] }));
        }
      });
  }

  private mapReservationsToCollaborators(items: ReservationListItem[]): void {
    const byId = new Map<number, Collaborator>();
    this.collaborators.forEach(c => byId.set(c.id, { ...c, events: [] }));

    for (const r of items) {
      // Your DTO must expose the staff/collaborator id (adjust property name if different)
      const collabId = (r as any).collaborateurId as number | undefined;
      if (!collabId) continue;

      if (!byId.has(collabId)) {
        byId.set(collabId, { id: collabId, name: `#${collabId}`, events: [] });
      }

      const start = `${r.dateReservation}T${r.heureDebut}:00`;
      const end = r.heureFin
        ? `${r.dateReservation}T${r.heureFin}:00`
        : this.addMinutesIso(start, (r as any).prestationDurationMinutes ?? 0);

      const titleParts = [
        (r as any).prestationNom,
        [r.clientNom, r.clientPrenom].filter(Boolean).join(' ')
      ].filter(Boolean);

      byId.get(collabId)!.events.push({
        title: titleParts.join(' — '),
        start,
        end
      });
    }

    this.collaborators = Array.from(byId.values());
    console.log('[AgendaMain] collaborators mapped with events:', this.collaborators);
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
