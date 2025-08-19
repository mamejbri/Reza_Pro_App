import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy } from '@angular/core';

type SectionId = 'overview' | 'prestations' | 'collabs' | 'clients' | 'rdv';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsComponent {
  sections: { id: SectionId; title: string }[] = [
    { id: 'overview',    title: 'Vue d’ensemble' },
    { id: 'prestations', title: 'Prestation & Catégories' },
    { id: 'collabs',     title: 'Collaborateurs' },
    { id: 'clients',     title: 'Clients' },
    { id: 'rdv',         title: 'RDV & Annulations' },
  ];

  active: SectionId = 'overview';

  setActive(id: SectionId) { this.active = id; }
  isActive(id: SectionId) { return this.active === id; }
}
