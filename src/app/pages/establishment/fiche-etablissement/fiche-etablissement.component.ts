import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { EtablissementService } from '../../../service/etablissement.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-fiche-etablissement',
  imports: [CommonModule, Dialog, InputTextModule, TextareaModule, ButtonModule,FormsModule],
  templateUrl: './fiche-etablissement.component.html',
  styleUrl: './fiche-etablissement.component.scss'
})
export class FicheEtablissementComponent {
  fileImportDialog = false;
  imageImportDialog = false;
  description = '';
  charLimit = 2000;

  loading = false;
  errorMsg = '';
  successMsg = '';

  images = [
    { id: 1, src: '/assets/images/signup-bg.jpg' },
    { id: 2, src: '/assets/images/signup-bg.jpg' },
    { id: 3, src: '/assets/images/signup-bg.jpg' }
  ];


get overLimit(): boolean {
    return (this.description?.length || 0) > this.charLimit;
  }

  constructor(private etabService: EtablissementService) {}

  onDescChange(_: string) {
    // If you'd like to do extra validation/sanitization, do it here.
    this.errorMsg = '';
    this.successMsg = '';
  }

  saveDescription() {
    this.errorMsg = '';
    this.successMsg = '';

    const desc = (this.description || '').trim();
    if (!desc) {
      this.errorMsg = 'La description ne peut pas être vide.';
      return;
    }
    if (desc.length > this.charLimit) {
      this.errorMsg = `La description dépasse ${this.charLimit} caractères.`;
      return;
    }

    this.loading = true;
    this.etabService.updateDescription(desc).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = 'Description sauvegardée.';
      },
      error: (err: any) => {
        console.error('update description error', err);
        this.loading = false;
        this.errorMsg = 'Échec de la sauvegarde.';
      }
    });
  }
}
