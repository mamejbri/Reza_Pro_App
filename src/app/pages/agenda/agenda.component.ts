import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

// Your three screens
import { AddRezaComponent } from './add-reza/add-reza.component';
import { PendingRezaComponent } from './pending-reza/pending-reza.component';
import { AgendaMainComponent } from './agenda-main/agenda-main.component';

type AgendaTab = 'agenda' | 'add' | 'pending';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule, ButtonModule, AddRezaComponent, PendingRezaComponent, AgendaMainComponent],
  templateUrl: './agenda.component.html',
  styleUrls: ['./agenda.component.scss']
})
export class AgendaComponent {
  // default to agenda so calendar shows first
  activeTab: AgendaTab = 'agenda';

  setTab(tab: AgendaTab) {
    this.activeTab = tab;
  }

  isActive(tab: AgendaTab): boolean {
    return this.activeTab === tab;
  }
}
