import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { AgendaDayViewComponent } from './agenda-day-view/agenda-day-view.component';
import { AgendaWeekViewComponent } from './agenda-week-view/agenda-week-view.component';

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
    selector: 'app-agenda-main',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        Dialog,
        ButtonModule,
        DatePicker,
        AgendaDayViewComponent,
        AgendaWeekViewComponent
    ],
    templateUrl: './agenda-main.component.html',
    styleUrls: ['./agenda-main.component.scss']
})
export class AgendaMainComponent {
    visible = false;
    selectedDate: Date = new Date();
    viewMode: 'day' | 'week' = 'day';
    selectedCollaboratorIndex = 0;

    collaborators: Collaborator[] = [
        {
            name: 'Naceur',
            events: [
                { title: 'Cil à cil', start: '2025-08-15T08:30:00', end: '2025-08-15T09:30:00' },
                { title: 'Volume russe', start: '2025-08-15T13:00:00', end: '2025-08-15T16:00:00' },
            ],
        },
        {
            name: 'Dali',
            events: [
                { title: 'Retouche', start: '2025-07-14T10:00:00', end: '2025-07-14T11:00:00' },
                { title: 'Retouche', start: '2025-07-15T09:00:00', end: '2025-07-15T10:00:00' },
                { title: 'Retouche', start: '2025-07-21T09:00:00', end: '2025-07-21T10:00:00' },
            ],
        },
        {
            name: 'Alexis',
            events: [
                { title: 'Retouche', start: '2025-07-18T10:00:00', end: '2025-07-18T11:00:00' },
            ],
        },
        {
            name: 'Océane',
            events: [
                { title: 'Retouche', start: '2025-07-19T10:00:00', end: '2025-07-19T11:00:00' },
            ],
        },
    ];

    showDialog(): void {
        this.visible = true;
    }

    onDateSelected(): void {
        this.visible = false;
    }

    onCollaboratorChange(): void {
    }

    switchToDayView(): void {
        this.viewMode = 'day';
    }

    switchToWeekView(): void {
        this.viewMode = 'week';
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
}
