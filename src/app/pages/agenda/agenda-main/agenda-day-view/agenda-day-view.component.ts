import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChildren,
  QueryList,
  AfterViewInit,
  TrackByFunction
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';

interface EventItem {
  title: string;
  start: string; // 'YYYY-MM-DDTHH:mm:ss'
  end: string;   // 'YYYY-MM-DDTHH:mm:ss'
}

interface Collaborator {
  name: string;
  events: EventItem[];
}

@Component({
  selector: 'app-agenda-day-view',
  standalone: true,
  imports: [CommonModule, FullCalendarModule],
  templateUrl: './agenda-day-view.component.html',
  styleUrls: ['./agenda-day-view.component.scss'],
})
export class AgendaDayViewComponent implements OnChanges, AfterViewInit {
  @Input() collaborators: Collaborator[] = [];
  @Input() selectedDate!: Date;

  @ViewChildren(FullCalendarComponent) calendars!: QueryList<FullCalendarComponent>;

  calendarOptionsList: CalendarOptions[] = [];

  ngAfterViewInit(): void {
    // When calendars get created/recreated, position them on selected day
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
        // compare strings to avoid TZ issues
        .filter(e => (e.start ?? '').slice(0, 10) === day)
        .map(e => ({ title: e.title, start: e.start, end: e.end }));

      return this.buildOptions({
        events: eventsForDay,
        initialDate: day
      });
    });
  }

  private buildOptions({
    events,
    initialDate,
  }: {
    events: EventInput[];
    initialDate: string;
  }): CalendarOptions {
    return {
      plugins: [timeGridPlugin],
      initialView: 'timeGridDay',
      initialDate,
      headerToolbar: false,
      allDaySlot: false,
      dayHeaders: false,
      slotMinTime: '08:00:00',
      slotMaxTime: '20:00:00',
      height: 590,
      events
    };
  }

  private gotoSelectedDateOnAll(): void {
    const d = this.selectedDate;
    if (!d || !this.calendars || this.calendars.length === 0) return;
    this.calendars.forEach((calendarRef) => {
      try {
        calendarRef.getApi().gotoDate(d);
      } catch { /* calendar not ready yet */ }
    });
  }

  private yyyyMmDd(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }
}
