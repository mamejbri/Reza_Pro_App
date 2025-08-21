import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { EtablissementService } from '../../../service/etablissement.service';
import { CategoryService } from '../../../service/category.service';
import { Category } from '../../../model/category.model';
import { RestaurantService } from '../../../service/restaurant.service';

@Component({
  selector: 'app-fiche-etablissement',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    Dialog, InputTextModule, TextareaModule,
    ButtonModule, IconFieldModule, InputIconModule
  ],
  templateUrl: './fiche-etablissement.component.html',
  styleUrl: './fiche-etablissement.component.scss'
})
export class FicheEtablissementComponent implements OnInit {
  // dialogs
  fileImportDialog = false;
  imageImportDialog = false;
  categoryDialog = false;

  // form fields (address)
  streetName = '';
  addressComplement = '';
  country = '';
  postalCode = '';
  city = '';

  // about
  searchTerm = '';
  description = '';
  charLimit = 2000;

  // ui
  loading = false;
  errorMsg = '';
  successMsg = '';

  // demo images
  images = [
    { id: 1, src: '/assets/images/signup-bg.jpg' },
    { id: 2, src: '/assets/images/signup-bg.jpg' },
    { id: 3, src: '/assets/images/signup-bg.jpg' }
  ];

  // categories
  categories: Category[] = [];
  selectedIds: number[] = [];

  isRestaurant = false;

  constructor(
    private etabService: EtablissementService,
    private categoryService: CategoryService,
    private restaurantService: RestaurantService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.isRestaurant = localStorage.getItem('businesstype') === 'RESTAURANT';
  }

  // ---------- categories ----------
  private loadCategories(): void {
    this.categoryService.listAll().subscribe({
      next: (list) => (this.categories = list ?? []),
      error: () => (this.categories = [])
    });
  }

  get filteredCategories(): Category[] {
    const q = this.searchTerm.trim().toLowerCase();
    return q
      ? this.categories.filter(c => c.name.toLowerCase().includes(q))
      : this.categories;
  }

  isSelected(catId: number): boolean {
    return this.selectedIds.includes(catId);
  }

  toggle(catId: number): void {
    if (this.isSelected(catId)) {
      this.selectedIds = this.selectedIds.filter(id => id !== catId);
    } else {
      this.selectedIds.push(catId);
    }
  }

  resetCategories(): void {
    this.selectedIds = [];
  }

  loadCategoriesMine(): void {
   this.categoryDialog=true;
  this.restaurantService.getMine().subscribe({
    next: (restaurant) => {
      // assuming restaurant has a "categories" field in the DTO
      this.selectedIds = restaurant?.categoryIds ?? [];
      console.log('Loaded my categories:', this.categories);
    },
    error: (err) => {
      console.error('Error loading categories', err);
      this.categories = [];
    }
  });
}


  saveCategories(): void {
  this.errorMsg = '';
  this.successMsg = '';

  if (this.selectedIds.length === 0) {
    this.errorMsg = 'Veuillez sélectionner au moins une catégorie.';
    return;
  }

  this.loading = true;
  this.restaurantService.updateMyCategories(this.selectedIds).subscribe({
    next: () => {
      this.loading = false;
      this.successMsg = 'Catégories mises à jour avec succès.';
      // fermer la popup si tu veux
      this.categoryDialog = false;
    },
    error: (err) => {
      console.error('update categories error', err);
      this.loading = false;
      this.errorMsg = 'Échec de la mise à jour des catégories.';
    }
  });
}


  // ---------- about / description ----------
  get overLimit(): boolean {
    return (this.description?.length || 0) > this.charLimit;
  }

  onDescChange(_: string) {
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
      error: (err) => {
        console.error('update description error', err);
        this.loading = false;
        this.errorMsg = 'Échec de la sauvegarde.';
      }
    });
  }
}
