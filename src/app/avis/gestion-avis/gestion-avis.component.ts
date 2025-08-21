// gestion-avis.component.ts
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-gestion-avis',
  imports: [CommonModule, ButtonModule],

  templateUrl: './gestion-avis.component.html',
  styleUrls: ['./gestion-avis.component.scss'],
  standalone: true
})
export class GestionAvisComponent {
  avisList = [
    { note: 4, date: '27/06/2025', commentaire: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes.' },
    { note: 4, date: '27/06/2025', commentaire: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes.' }
  ];
}
