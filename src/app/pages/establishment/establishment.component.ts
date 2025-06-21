import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { FicheEtablissementComponent } from './fiche-etablissement/fiche-etablissement.component';
import { GestionHoraireComponent } from "./gestion-horaire/gestion-horaire.component";

@Component({
  selector: 'app-settings',
  imports: [CommonModule, ButtonModule, FicheEtablissementComponent, GestionHoraireComponent],
  templateUrl: './establishment.component.html',
  styleUrl: './establishment.component.scss'
})
export class EstablishmentComponent {
  tabs = [
    { key: 'fiche', label: 'Fiche d’établissement' },
    { key: 'gestion', label: 'Gestion d’horaire' },
    { key: 'collaborateur', label: 'Collaborateur' },
    { key: 'ressources', label: 'Ressources' }
  ];

  selectedTab = 'fiche';

  constructor() { }

  selectTab(tabKey: string) {
    this.selectedTab = tabKey;
  }
}
