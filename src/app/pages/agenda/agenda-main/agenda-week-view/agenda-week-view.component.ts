import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarModule, FullCalendarComponent } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import { Dialog } from 'primeng/dialog';

interface EventItem {
  title: string;
  start: string; // 'YYYY-MM-DDTHH:mm:ss'
  end: string;   // 'YYYY-MM-DDTHH:mm:ss'
}

@Component({
  selector: 'app-agenda-week-view',
  standalone: true,
  imports: [CommonModule, FullCalendarModule, Dialog],
  templateUrl: './agenda-week-view.component.html',
  styleUrls: ['./agenda-week-view.component.scss']
})
export class AgendaWeekViewComponent implements OnChanges {
  @Input() collaborator!: { name: string; events: EventItem[] };
  @Input() selectedDate!: Date;

  @ViewChild(FullCalendarComponent) calendarComponent!: FullCalendarComponent;

  calendarOptions!: CalendarOptions;

  // Dialog state
  dialogVisible = false;
  clickedEvent: { title?: string; start?: string; end?: string } | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedDate'] || changes['collaborator']) {
      const startOfWeek = this.getStartOfWeek(this.selectedDate);
      const endOfWeek = this.getEndOfWeek(startOfWeek);

      const filteredEvents = (this.collaborator?.events ?? []).filter(event => {
        const date = new Date(event.start);
        return date >= startOfWeek && date <= endOfWeek;
      });

      this.calendarOptions = this.buildOptions(filteredEvents, startOfWeek);

      setTimeout(() => {
        this.calendarComponent?.getApi().gotoDate(startOfWeek);
      });
    }
  }

  buildOptions(events: EventItem[], initialDate: Date): CalendarOptions {
    return {
      plugins: [timeGridPlugin],
      initialView: 'timeGridWeek',
      initialDate: initialDate.toISOString().split('T')[0],
      headerToolbar: false,
      slotMinTime: '08:00:00',
      slotMaxTime: '23:00:00',
      height: 634,
      events,
      allDaySlot: false,
      dayHeaders: true,
      firstDay: 1,
      hiddenDays: [],
      dayHeaderFormat: { weekday: 'short', day: '2-digit', month: '2-digit' },
      slotLabelFormat: { hour: '2-digit', minute: '2-digit', hour12: false },

      // Native tooltip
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
          end: arg.event.end?.toISOString()
        };
        this.dialogVisible = true;
      }
    };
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

  private fmtTime(d: Date): string {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }
}
