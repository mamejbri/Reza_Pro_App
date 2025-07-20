import {
    Component,
    Input,
    OnChanges,
    SimpleChanges,
    ViewChildren,
    QueryList
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';

interface EventItem {
    title: string;
    start: string;
    end: string;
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
export class AgendaDayViewComponent implements OnChanges {
    @Input() collaborators: Collaborator[] = [];
    @Input() selectedDate!: Date;

    @ViewChildren(FullCalendarComponent) calendars!: QueryList<FullCalendarComponent>;

    calendarOptionsList: CalendarOptions[] = [];

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['selectedDate'] || changes['collaborators']) {
            this.updateCalendarOptions();

            // Wait for DOM update, then call gotoDate() on each calendar
            setTimeout(() => {
                this.calendars.forEach((calendarRef) => {
                    calendarRef.getApi().gotoDate(this.selectedDate);
                });
            });
        }
    }

    updateCalendarOptions(): void {
        this.calendarOptionsList = this.collaborators.map((collaborator, index) =>
            this.buildOptions({
                events: this.filterEvents(collaborator.events),
                showTimeAxis: index === 0,
                initialDate: this.selectedDate.toISOString().split('T')[0],
            })
        );
    }

    buildOptions({
        events,
        showTimeAxis,
        initialDate,
    }: {
        events: EventItem[];
        showTimeAxis: boolean;
        initialDate: string;
    }): CalendarOptions {
        return {
            plugins: [timeGridPlugin],
            initialView: 'timeGridDay',
            initialDate,
            headerToolbar: false,
            slotMinTime: '08:00:00',
            slotMaxTime: '20:00:00',
            height: 590,
            events,
            allDaySlot: false,
            slotLabelContent: showTimeAxis ? undefined : () => null,
            slotLabelFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
            dayHeaders: false,
        };
    }

    filterEvents(events: EventItem[]): EventItem[] {
        return events.filter(event =>
            this.isSameDate(new Date(event.start), this.selectedDate)
        );
    }

    isSameDate(a: Date, b: Date): boolean {
        return (
            a.getFullYear() === b.getFullYear() &&
            a.getMonth() === b.getMonth() &&
            a.getDate() === b.getDate()
        );
    }
}
