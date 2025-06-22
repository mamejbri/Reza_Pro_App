import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { FicheEtablissementComponent } from './fiche-etablissement/fiche-etablissement.component';
import { GestionHoraireComponent } from "./gestion-horaire/gestion-horaire.component";
import { CollaborateurComponent } from "./collaborateur/collaborateur.component";
import { RessourcesComponent } from "./ressources/ressources.component";

@Component({
  selector: 'app-settings',
  imports: [CommonModule, ButtonModule, FicheEtablissementComponent, GestionHoraireComponent, CollaborateurComponent, RessourcesComponent],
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
