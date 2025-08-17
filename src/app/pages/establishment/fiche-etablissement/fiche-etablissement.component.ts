import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { EtablissementService } from '../../../service/etablissement.service';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

interface Category { id: string | number; name: string; imageUrl: string; }

@Component({
  selector: 'app-fiche-etablissement',
  imports: [CommonModule, Dialog, InputTextModule, TextareaModule, ButtonModule, FormsModule, IconFieldModule, InputIconModule],
  templateUrl: './fiche-etablissement.component.html',
  styleUrl: './fiche-etablissement.component.scss'
})
export class FicheEtablissementComponent {
  fileImportDialog = false;
  imageImportDialog = false;
  categoryDialog = false;

  searchTerm = '';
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

  categories: Category[] = [
    { id: 1, name: 'Catégorie 1', imageUrl: '/assets/images/logo.png' },
    { id: 2, name: 'Catégorie 2', imageUrl: '/assets/images/logo.png' },
    { id: 3, name: 'Catégorie 3', imageUrl: '/assets/images/logo.png' },
    { id: 4, name: 'Catégorie 4', imageUrl: '/assets/images/logo.png' },
  ];

  selectedIds = new Set<Category['id']>();

  get filteredCategories() {
    const q = this.searchTerm.trim().toLowerCase();
    return q ? this.categories.filter(c => c.name.toLowerCase().includes(q)) : this.categories;
  }

  isSelected(cat: Category) { return this.selectedIds.has(cat.id); }

  toggle(cat: Category) {
    this.isSelected(cat) ? this.selectedIds.delete(cat.id) : this.selectedIds.add(cat.id);
  }

  get overLimit(): boolean {
    return (this.description?.length || 0) > this.charLimit;
  }

  constructor(private etabService: EtablissementService) { }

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
