import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GestionAvisComponent } from './gestion-avis/gestion-avis.component';
import { AvisContestesComponent } from './avis-contestes/avis-contestes.component';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-avis',
  standalone: true,
  imports: [CommonModule, GestionAvisComponent, AvisContestesComponent, Button],
  templateUrl: './avis.component.html',
  styleUrl: './avis.component.scss'
})
export class AvisComponent {
  activeTab: 'gestion' | 'contestes' = 'gestion';
}
