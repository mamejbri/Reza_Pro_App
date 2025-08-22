import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChildren,
  QueryList,
  AfterViewInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import { Dialog } from 'primeng/dialog';

interface EventItem {
  title: string;            // display title
  start: string;            // 'YYYY-MM-DDTHH:mm:ss'
  end: string;              // 'YYYY-MM-DDTHH:mm:ss'
}

interface Collaborator {
  name: string;
  events: EventItem[];
}

@Component({
  selector: 'app-agenda-day-view',
  standalone: true,
  imports: [CommonModule, FullCalendarModule, Dialog],
  templateUrl: './agenda-day-view.component.html',
  styleUrls: ['./agenda-day-view.component.scss'],
})
export class AgendaDayViewComponent implements OnChanges, AfterViewInit {
  @Input() collaborators: Collaborator[] = [];
  @Input() selectedDate!: Date;

  @ViewChildren(FullCalendarComponent) calendars!: QueryList<FullCalendarComponent>;

  calendarOptionsList: CalendarOptions[] = [];

  // Dialog state (opened on click)
  dialogVisible = false;
  clickedEvent: {
    title?: string;
    start?: string;
    end?: string;
    resource?: string;
  } | null = null;

  ngAfterViewInit(): void {
    this.calendars.changes.subscribe(() => this.gotoSelectedDateOnAll());
    this.gotoSelectedDateOnAll();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedDate'] || changes['collaborators']) {
      this.updateCalendarOptions();
      this.gotoSelectedDateOnAll();
    }
  }

  private updateCalendarOptions(): void {
    const day = this.yyyyMmDd(this.selectedDate);

    this.calendarOptionsList = this.collaborators.map((collab) => {
      const eventsForDay: EventInput[] = (collab.events ?? [])
        .filter(e => (e.start ?? '').slice(0, 10) === day)
        .map(e => ({ title: e.title, start: e.start, end: e.end }));

      return this.buildOptions({
        events: eventsForDay,
        initialDate: day,
        resourceName: collab.name
      });
    });
  }

  private buildOptions({
    events,
    initialDate,
    resourceName
  }: {
    events: EventInput[];
    initialDate: string;
    resourceName: string;
  }): CalendarOptions {
    return {
      plugins: [timeGridPlugin],
      initialView: 'timeGridDay',
      initialDate,
      headerToolbar: false,
      allDaySlot: false,
      dayHeaders: false,
      slotMinTime: '06:00:00',
      slotMaxTime: '23:59:00',
      height: 590,
      slotLabelFormat: { hour: '2-digit', minute: '2-digit', hour12: false },

      events,
      // Native tooltip on hover
      eventDidMount: (info) => {
        const start = info.event.start ? this.fmtTime(info.event.start) : '';
        const end = info.event.end ? this.fmtTime(info.event.end) : '';
        const tip = `${info.event.title}\n${start} – ${end}`;
        (info.el as HTMLElement).setAttribute('title', tip);
      },
      // Dialog on click
      eventClick: (arg) => {
        this.clickedEvent = {
          title: arg.event.title,
          start: arg.event.start?.toISOString(),
          end: arg.event.end?.toISOString(),
          resource: resourceName
        };
        this.dialogVisible = true;
      }
    };
  }

  private gotoSelectedDateOnAll(): void {
    const d = this.selectedDate;
    if (!d || !this.calendars || this.calendars.length === 0) return;
    this.calendars.forEach((calendarRef) => {
      try { calendarRef.getApi().gotoDate(d); } catch {}
    });
  }

  private yyyyMmDd(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  private fmtTime(d: Date): string {
    // 24h HH:mm
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    // if you prefer Angular date pipe, you could store toISOString() and use in template;
    // but native formatting is fine for the tooltip.
  }
}
