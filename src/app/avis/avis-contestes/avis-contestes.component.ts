// avis-contestes.component.ts
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-avis-contestes',
    imports: [CommonModule, ButtonModule],

  templateUrl: './avis-contestes.component.html',
  styleUrls: ['./avis-contestes.component.scss'],
  standalone: true
})
export class AvisContestesComponent {
  avisContestes = [
    { note: 1, date: '27/06/2025', commentaire: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes.' }
  ];
}
