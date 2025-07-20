import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { AgendaMainComponent } from './agenda-main/agenda-main.component';
import { AddRezaComponent } from './add-reza/add-reza.component';
import { PendingRezaComponent } from './pending-reza/pending-reza.component';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule, ButtonModule, AgendaMainComponent, AddRezaComponent, PendingRezaComponent],
  templateUrl: './agenda.component.html',
  styleUrl: './agenda.component.scss',
})
export class AgendaComponent {
  tabs = [
    { key: 'agenda', label: 'Agenda' },
    { key: 'addReza', label: 'REZA en attente' },
    { key: 'pendingReza', label: 'Ajouter une REZA' },
  ];

  selectedTab = 'agenda';

  constructor() { }

  selectTab(tabKey: string) {
    this.selectedTab = tabKey;
  }
}
