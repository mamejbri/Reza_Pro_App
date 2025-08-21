import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';

import {
  OpeningHoursService,
  DayHoursDto,
  UpdateOpeningHoursRequest,
  WorkingDays
} from '../../../service/opening-hours.service';

import {
  BookingSettingsService,
  BookingCancelConfigDto,
  TimeUnit as UiTimeUnit
} from '../../../service/booking-settings.service';

@Component({
  selector: 'app-gestion-horaire',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, DatePicker, InputTextModule, RadioButtonModule, SelectModule],
  templateUrl: './gestion-horaire.component.html',
  styleUrl: './gestion-horaire.component.scss'
})
export class GestionHoraireComponent implements OnInit {
  // ====== Edit toggles ======
  isEditingOpenings = false;
  isEditingBooking = false;
  isEditingCancel = false;

  // ====== Messages ======
  msgOpenings = '';
  errOpenings = '';
  msgBooking = '';
  errBooking = '';
  msgCancel = '';
  errCancel = '';

  // ====== Opening hours data (unchanged) ======
  days = [
    { label: 'Lu', fullLabel: 'Lundi',     value: 'MONDAY',    selected: true,  slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Ma', fullLabel: 'Mardi',     value: 'TUESDAY',   selected: true,  slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Me', fullLabel: 'Mercredi',  value: 'WEDNESDAY', selected: true,  slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Je', fullLabel: 'Jeudi',     value: 'THURSDAY',  selected: true,  slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Ve', fullLabel: 'Vendredi',  value: 'FRIDAY',    selected: true,  slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Sa', fullLabel: 'Samedi',    value: 'SATURDAY',  selected: true,  slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Di', fullLabel: 'Dimanche',  value: 'SUNDAY',    selected: true,  slots: [{ from: '09:00', to: '20:00' }] }
  ];

  // slot display granularity
  slotDisplayValue = 30;
  slotDisplayUnit: UiTimeUnit = 'min';

  // ====== Booking windows (UI) ======
  // "Jusqu'au X avant"  -> MAX
  bookingUntilValue: number | null = null;
  bookingUntilUnit: UiTimeUnit | null = 'min';
  // "Avant le RDV X"    -> MIN
  bookingFromValue: number | null = null;
  bookingFromUnit: UiTimeUnit | null = 'min';

  // ====== Cancellation policy (UI) ======
  cancelValue: number | null = null;
  cancelUnit: UiTimeUnit | null = 'min';

  unitOptions = [
  { label: 'Minutes', value: 'MINUTES' as UiTimeUnit },
  { label: 'Heures',  value: 'HOURS' as UiTimeUnit },
  { label: 'Jours',   value: 'DAYS' as UiTimeUnit },
  { label: 'Mois',    value: 'MONTHS' as UiTimeUnit }
];

  private dayMap: Record<string, WorkingDays> = {
    MONDAY: 'MONDAY',
    TUESDAY: 'TUESDAY',
    WEDNESDAY: 'WEDNESDAY',
    THURSDAY: 'THURSDAY',
    FRIDAY: 'FRIDAY',
    SATURDAY: 'SATURDAY',
    SUNDAY: 'SUNDAY',
  };

  constructor(
    private ohService: OpeningHoursService,
    private bookingService: BookingSettingsService
  ) {}

  ngOnInit(): void {
    this.loadOpenings();
    this.loadBookingCancel();
  }

  // ====== OPENING HOURS (same behavior) ======
  private loadOpenings(): void {
    this.ohService.getMine().subscribe({
      next: (list) => {
        this.days.forEach(d => { d.selected = false; d.slots = []; });

        list.forEach((d) => {
          const entry = this.days.find(x => x.value === d.day);
          if (!entry) return;
          entry.selected = true;

          const mOpen  = this.normalizeTime(d.heureOuvertureMatin);
          const mClose = this.normalizeTime(d.heureFermetureMatin);
          const aOpen  = this.normalizeTime(d.heureOuvertureMidi);
          const aClose = this.normalizeTime(d.heureFermetureMidi);

          if (mOpen && aClose && !mClose && !aOpen) {
            entry.slots = [{ from: mOpen, to: aClose }];
          } else if (mOpen && mClose && aOpen && aClose) {
            entry.slots = [
              { from: mOpen, to: mClose },
              { from: aOpen, to: aClose }
            ];
          } else if (mOpen && mClose && !aOpen && !aClose) {
            entry.slots = [{ from: mOpen, to: mClose }];
          } else if (!mOpen && !mClose && aOpen && aClose) {
            entry.slots = [{ from: aOpen, to: aClose }];
          } else {
            entry.slots = [];
          }
        });

        this.days.forEach(d => {
          if (d.selected && d.slots.length === 0) {
            d.slots = [{ from: '', to: '' }];
          }
        });
      }
    });
  }

  saveOpenings(): void {
    this.errOpenings = '';
    this.msgOpenings = '';

    const daysPayload: DayHoursDto[] = [];
    for (const d of this.days) {
      if (!d.selected) continue;
      const dayEnum = this.dayMap[d.value];
      const slots = d.slots || [];

      if (slots.length <= 1) {
        const s = slots[0] || { from: null, to: null };
        daysPayload.push({
          day: dayEnum,
          heureOuvertureMatin: this.toHHMM(s.from),
          heureFermetureMatin: null,
          heureOuvertureMidi:  null,
          heureFermetureMidi:  this.toHHMM(s.to)
        });
      } else {
        const s1 = slots[0];
        const s2 = slots[1];
        daysPayload.push({
          day: dayEnum,
          heureOuvertureMatin: this.toHHMM(s1.from),
          heureFermetureMatin: this.toHHMM(s1.to),
          heureOuvertureMidi:  this.toHHMM(s2.from),
          heureFermetureMidi:  this.toHHMM(s2.to)
        });
      }
    }

    const req: UpdateOpeningHoursRequest = { days: daysPayload };
    this.ohService.update(req).subscribe({
      next: () => {
        this.msgOpenings = 'Horaires enregistrés.';
        this.isEditingOpenings = false;
        this.loadOpenings();
      },
      error: () => this.errOpenings = 'Échec de l’enregistrement des horaires.'
    });
  }

  // ====== BOOKING + CANCEL ======
  private loadBookingCancel(): void {
    this.bookingService.get().subscribe({
      next: (dto) => {
        // map backend -> UI
        this.bookingFromValue  = dto.priseRdvMinValeur ?? null;
        this.bookingFromUnit   = this.mapUnitBack(dto.priseRdvMinUnite);
        this.bookingUntilValue = dto.priseRdvMaxValeur ?? null;
        this.bookingUntilUnit  = this.mapUnitBack(dto.priseRdvMaxUnite);

        this.cancelValue = dto.annulationRdvValeur ?? null;
        this.cancelUnit  = this.mapUnitBack(dto.annulationRdvUnite);
      }
    });
  }

  saveBooking(): void {
    this.errBooking = '';
    const dto: BookingCancelConfigDto = {
      priseRdvMinValeur: this.bookingFromValue,
      priseRdvMinUnite:  this.mapUnitToApi(this.bookingFromUnit),
      priseRdvMaxValeur: this.bookingUntilValue,
      priseRdvMaxUnite:  this.mapUnitToApi(this.bookingUntilUnit),
      // keep current cancel values (so both sections share one DTO on backend)
      annulationRdvValeur: this.cancelValue,
      annulationRdvUnite:  this.mapUnitToApi(this.cancelUnit),
    };

    this.bookingService.update(dto).subscribe({
      next: () => {
        this.msgBooking = 'Paramètres de prise de RDV enregistrés.';
        this.isEditingBooking = false;
        this.loadBookingCancel();
      },
      error: () => this.errBooking = 'Échec de l’enregistrement des paramètres de prise de RDV.'
    });
  }

  saveCancel(): void {
    this.errCancel = '';
    const dto: BookingCancelConfigDto = {
      // preserve current booking values
      priseRdvMinValeur: this.bookingFromValue,
      priseRdvMinUnite:  this.mapUnitToApi(this.bookingFromUnit),
      priseRdvMaxValeur: this.bookingUntilValue,
      priseRdvMaxUnite:  this.mapUnitToApi(this.bookingUntilUnit),
      // update cancel
      annulationRdvValeur: this.cancelValue,
      annulationRdvUnite:  this.mapUnitToApi(this.cancelUnit),
    };

    this.bookingService.update(dto).subscribe({
      next: () => {
        this.msgCancel = 'Politique d’annulation enregistrée.';
        this.isEditingCancel = false;
        this.loadBookingCancel();
      },
      error: () => this.errCancel = 'Échec de l’enregistrement de la politique d’annulation.'
    });
  }

  // ====== UI helpers ======
  startEdit(section: 'openings' | 'booking' | 'cancel'): void {
    if (section === 'openings') this.isEditingOpenings = true;
    if (section === 'booking')  this.isEditingBooking  = true;
    if (section === 'cancel')   this.isEditingCancel   = true;
    this.clearMessages(section);
  }

  cancelEdit(section: 'openings' | 'booking' | 'cancel'): void {
    if (section === 'openings') { this.isEditingOpenings = false; this.loadOpenings(); }
    if (section === 'booking')  { this.isEditingBooking  = false; this.loadBookingCancel(); }
    if (section === 'cancel')   { this.isEditingCancel   = false; this.loadBookingCancel(); }
    this.clearMessages(section);
  }

  toggleDay(day: any) {
    if (!this.isEditingOpenings) return;
    day.selected = !day.selected;
    if (day.selected && (!day.slots || day.slots.length === 0)) {
      day.slots = [{ from: '', to: '' }];
    }
  }
  addTimeSlot(day: any) {
    if (!this.isEditingOpenings) return;
    if (!day.slots) day.slots = [];
    if (day.slots.length >= 2) return;
    day.slots.push({ from: '', to: '' });
  }
  removeTimeSlot(day: any, index: number) {
    if (!this.isEditingOpenings) return;
    if (!day.slots) return;
    day.slots.splice(index, 1);
    if (day.slots.length === 0 && day.selected) {
      day.slots = [{ from: '', to: '' }];
    }
  }

  private clearMessages(section: 'openings' | 'booking' | 'cancel') {
    if (section === 'openings') { this.msgOpenings = ''; this.errOpenings = ''; }
    if (section === 'booking')  { this.msgBooking  = ''; this.errBooking  = ''; }
    if (section === 'cancel')   { this.msgCancel   = ''; this.errCancel   = ''; }
  }

  // ====== Time helpers (unchanged) ======
  private normalizeTime(t?: string | null): string | null {
    if (!t) return null;
    if (/^\d{2}:\d{2}$/.test(t)) return t;
    if (/^\d{2}:\d{2}:\d{2}$/.test(t)) return t.slice(0, 5);
    return t;
  }
  private toHHMM(t: string | Date | null | undefined): string | null {
    if (!t) return null;
    if (typeof t === 'string') return this.normalizeTime(t);
    const d = t as Date;
    const hh = `${d.getHours()}`.padStart(2, '0');
    const mm = `${d.getMinutes()}`.padStart(2, '0');
    return `${hh}:${mm}`;
  }

  // ====== Unit mapping (if backend enum differs) ======
  private mapUnitToApi(u: UiTimeUnit | null): any {
    // If your backend enum is MIN/HOUR/DAY/MONTH, map here:
    // return u ? u.toUpperCase() : null;
    return u; // same strings on both sides
  }
  private mapUnitBack(u: any): UiTimeUnit | null {
  if (!u) return null;
  const s = String(u).toUpperCase();
  if (['MINUTES','HOURS','DAYS','MONTHS'].includes(s)) {
    return s as UiTimeUnit;
  }
  return null;
  }
}
