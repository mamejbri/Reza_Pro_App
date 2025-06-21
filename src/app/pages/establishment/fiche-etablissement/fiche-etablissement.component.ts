import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-fiche-etablissement',
  imports: [CommonModule, Dialog, InputTextModule, TextareaModule, ButtonModule],
  templateUrl: './fiche-etablissement.component.html',
  styleUrl: './fiche-etablissement.component.scss'
})
export class FicheEtablissementComponent {
  fileImportDialog = false;
  imageImportDialog = false;

  images = [
    { id: 1, src: '/assets/images/signup-bg.jpg' },
    { id: 2, src: '/assets/images/signup-bg.jpg' },
    { id: 3, src: '/assets/images/signup-bg.jpg' }
  ];
}
