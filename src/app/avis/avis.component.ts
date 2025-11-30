import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Button } from 'primeng/button';

import { GestionAvisComponent } from './gestion-avis/gestion-avis.component';
import { AvisContestesComponent } from './avis-contestes/avis-contestes.component';

@Component({
  selector: 'app-avis',
  standalone: true,
  imports: [CommonModule, HttpClientModule, GestionAvisComponent, AvisContestesComponent, Button],
  templateUrl: './avis.component.html',
  styleUrl: './avis.component.scss'
})
export class AvisComponent {
  activeTab: 'gestion' | 'contestes' = 'gestion';
}
