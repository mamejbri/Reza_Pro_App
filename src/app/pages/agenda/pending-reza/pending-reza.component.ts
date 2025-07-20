import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-pending-reza',
    standalone: true,
    imports: [CommonModule, ButtonModule],
    templateUrl: './pending-reza.component.html',
    styleUrls: ['./pending-reza.component.scss']
})
export class PendingRezaComponent {
    collaborators: any[] = [
        { name: 'Client', date: '07/07/2025', time: '11:30', duration: '30', key: 'Collaborateur 1' },
        { name: 'Client', date: '07/07/2025', time: '11:30', duration: '30', key: 'Collaborateur 2' },
        { name: 'Client', date: '07/07/2025', time: '11:30', duration: '30', key: 'Collaborateur 3' },
        { name: 'Client', date: '07/07/2025', time: '11:30', duration: '30', key: 'Collaborateur 4' },
    ];
}
