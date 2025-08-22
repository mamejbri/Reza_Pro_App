import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import {
  EtablissementAddress,
  EtablissementService,
  UpdateAddressPayload
} from '../../../service/etablissement.service';
import { CategoryService } from '../../../service/category.service';
import { Category } from '../../../model/category.model';
import { RestaurantService } from '../../../service/restaurant.service';
import { BookingOptionsDto, ReservationService } from '../../../service/reservation.service';
import { AuthService } from '../../../service/auth/auth.service';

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

  // edit toggles (all sections read-only by default)
  isEditingAddress = false;
  isEditingAbout = false;
  isEditingPhotos = false;
  isEditingDocs = false;

  // form fields (address)
  streetName = '';
  addressComplement = '';
  country = '';
  postalCode = '';
  city = '';

  // about
  searchTerm = '';
  description = '';          // <- now loaded from backend getInfo()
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

  // categories from backend
  categories: Category[] = [];        // full catalog for display
  selectedIds = new Set<number>();    // normalized numeric ids only
  isRestaurant: boolean | undefined;

  constructor(
    private etabService: EtablissementService,
    private categoryService: CategoryService,
    private restaurantService: RestaurantService,
    private reservations: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadMyAddress();
    // optional: preload categories & current selection so first dialog open is instant
    this.initCategories();
    this.loadBusinessType();
  }

  // ---------- Address ----------
  private loadMyAddress(): void {
    this.loading = true;
    this.etabService.getInfo().subscribe({
      next: (addr: EtablissementAddress) => {
        this.streetName        = addr?.streetName ?? '';
        this.addressComplement = addr?.addressComplement ?? '';
        this.country           = addr?.country ?? '';
        this.postalCode        = addr?.postalCode ?? '';
        this.city              = addr?.city ?? '';
        this.description       = (addr as any)?.description ?? this.description; // load description from same DTO
        this.loading = false;
      },
      error: (err) => {
        console.error('[getInfo] error', err);
        this.loading = false;
      }
    });
  }

  startEdit(section: 'address' | 'about' | 'photos' | 'docs'): void {
    this.setEditing(section, true);
  }
  cancelEdit(section: 'address' | 'about' | 'photos' | 'docs'): void {
    this.setEditing(section, false);
    this.errorMsg = '';
    this.successMsg = '';
    // If you want to restore original values on cancel, re-fetch here:
    if (section === 'address' || section === 'about') this.loadMyAddress();
  }
  private setEditing(section: string, v: boolean): void {
    if (section === 'address') this.isEditingAddress = v;
    if (section === 'about')   this.isEditingAbout = v;
    if (section === 'photos')  this.isEditingPhotos = v;
    if (section === 'docs')    this.isEditingDocs = v;
  }

  updateAddress(): void {
    this.errorMsg = '';
    this.successMsg = '';

    const payload: UpdateAddressPayload = {
      streetName: (this.streetName || '').trim(),
      addressComplement: (this.addressComplement || '').trim() || null,
      country: (this.country || '').trim(),
      postalCode: (this.postalCode || '').trim(),
      city: (this.city || '').trim(),
      // if your API accepts it here too, include description:
      // description: (this.description || '').trim()
    } as any;

    if (!payload.streetName || !payload.country || !payload.postalCode || !payload.city) {
      this.errorMsg = 'Veuillez renseigner tous les champs obligatoires (rue, pays, code postal, ville).';
      return;
    }

    this.loading = true;
    this.etabService.updateAddress(payload).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = 'Adresse mise à jour avec succès.';
        this.cancelEdit('address');
      },
      error: (err) => {
        console.error('[updateAddress] error', err);
        this.loading = false;
        this.errorMsg = 'Échec de la mise à jour de l’adresse.';
      }
    });
  }

  finishPhotosEdit(): void { this.isEditingPhotos = false; }
  finishDocsEdit(): void { this.isEditingDocs = false; }

  // ---------- Categories ----------
  private normId(id: string | number | null | undefined): number {
    return typeof id === 'string' ? Number(id) : Number(id ?? 0);
  }

  private initCategories(): void {
    // load full catalog
    this.categoryService.listAll().subscribe({
      next: (list) => (this.categories = list ?? []),
      error: () => (this.categories = [])
    });
    // load mine to set preselection
    this.restaurantService.getMine().subscribe({
      next: (dto) => {
        const ids = (dto?.categories ?? []).map((c: any) => this.normId(c.id));
        this.selectedIds = new Set(ids);
      },
      error: () => this.selectedIds.clear()
    });
  }

  openCategories(): void {
    this.categoryDialog = true;

    // ensure catalog exists
    if (!this.categories.length) {
      this.categoryService.listAll().subscribe({
        next: (list) => (this.categories = list ?? []),
        error: () => (this.categories = [])
      });
    }
    // refresh selection each open
    this.restaurantService.getMine().subscribe({
      next: (dto) => {
        const ids = (dto?.categories ?? []).map((c: any) => this.normId(c.id));
        this.selectedIds = new Set(ids);
      },
      error: () => this.selectedIds.clear()
    });
  }
private loadBusinessType(): void {
    this.reservations.getBookingOptionsMine().subscribe({
      next: (opts: BookingOptionsDto) => {
        const raw =
          (opts as any)?.businessType ??
          (opts as any)?.business_type ??
          (opts as any)?.type ?? '';
        this.isRestaurant = String(raw).toUpperCase() === 'RESTAURANT';
      },
      error: (err) => {
        console.error('[Sidebar] booking-options mine failed', err);
        // If we can’t detect, default to non-restaurant (show Parametre Agenda)
        this.isRestaurant = false;
      }
    });
  }
  get filteredCategories(): Category[] {
    const q = this.searchTerm.trim().toLowerCase();
    const list = this.categories ?? [];
    return q ? list.filter(c => (c.name || '').toLowerCase().includes(q)) : list;
  }

  isSelected(id: Category['id']): boolean {
    return this.selectedIds.has(this.normId(id));
  }

  toggle(id: Category['id']): void {
    const nid = this.normId(id);
    this.selectedIds.has(nid) ? this.selectedIds.delete(nid) : this.selectedIds.add(nid);
  }

  resetCategories(): void {
    this.selectedIds.clear();
  }

  saveCategories(): void {
    if (!this.isEditingAbout) return;
    const ids = Array.from(this.selectedIds);
    this.restaurantService.updateMyCategories(ids).subscribe({
      next: () => {
        this.successMsg = 'Catégories enregistrées.';
        // re-sync selection from server (optional)
        this.initCategories();
      },
      error: () => (this.errorMsg = 'Échec de l’enregistrement des catégories.')
    });
  }

  // ---------- About / Description ----------
  get overLimit(): boolean {
    return (this.description?.length || 0) > this.charLimit;
  }
  onDescChange(_: string) {
    this.errorMsg = '';
    this.successMsg = '';
  }
  saveDescription(): void {
    if (!this.isEditingAbout) return;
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
        this.isEditingAbout = false;
      },
      error: (err) => {
        console.error('update description error', err);
        this.loading = false;
        this.errorMsg = 'Échec de la sauvegarde.';
      }
    });
  }
}
