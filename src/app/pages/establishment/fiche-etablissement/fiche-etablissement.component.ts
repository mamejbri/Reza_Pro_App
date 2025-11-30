// src/app/pages/fiche-etablissement/fiche-etablissement.component.ts
import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { AutoCompleteModule } from 'primeng/autocomplete';

import { from } from 'rxjs';
import { concatMap, finalize } from 'rxjs/operators';

import {
  EtablissementAddress,
  EtablissementService,
  UpdateAddressPayload
} from '../../../service/etablissement.service';

import { BookingOptionsDto, ReservationService } from '../../../service/reservation.service';

import { UploadService, UploadResponse } from '../../../service/upload.service';
import { GalleryService, PhotoItem } from '../../../service/gallery.service';

// maps proxy service
import {
  MapsApiService,
  PlacePrediction
} from '../../../service/maps-api.service';
import { BusinessTypeCode, FilterGroupResponse, FilterOption, FilterService } from '../../../service/filter.service';



@Component({
  selector: 'app-fiche-etablissement',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    DialogModule, InputTextModule, TextareaModule,
    ButtonModule, IconFieldModule, InputIconModule,
    AutoCompleteModule
  ],
  templateUrl: './fiche-etablissement.component.html',
  styleUrl: './fiche-etablissement.component.scss'
})
export class FicheEtablissementComponent implements OnInit {
  // dialogs
  @ViewChild('photosSlider') photosSlider!: ElementRef<HTMLDivElement>;
  @ViewChild('menuSlider') menuSlider!: ElementRef<HTMLDivElement>;
draftFilterIds = new Set<number>();

  scrollLeft(type: 'photos' | 'menu') {
    const slider = type === 'photos' ? this.photosSlider : this.menuSlider;
    slider?.nativeElement?.scrollBy({ left: -250, behavior: 'smooth' });
  }

  scrollRight(type: 'photos' | 'menu') {
    const slider = type === 'photos' ? this.photosSlider : this.menuSlider;
    slider?.nativeElement?.scrollBy({ left: +250, behavior: 'smooth' });
  }

  fileImportDialog = false;
  imageImportDialog = false;

  // filtre dialog
  filterDialog = false;

  // edit toggles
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

  // suggestions buffer for the autocomplete
  addressSuggestions: PlacePrediction[] = [];

  // about
  description = '';
  charLimit = 2000;

  // ui
  loading = false;
  errorMsg = '';
  successMsg = '';

  // photos
  images: PhotoItem[] = [];
  menuImages: PhotoItem[] = [];
  captionDraft: Record<number, string> = {};

  // mode to know if current upload is for menu photos (Documents section)
  menuUploadMode = false;

  // type d'établissement
  isRestaurant: boolean | undefined;
  businessType: BusinessTypeCode | '' = '';

  // ---- Filtres ----
  filterGroups: FilterGroupResponse[] = [];
  selectedFilterIds = new Set<number>();
  filterSearchTerm = '';

  constructor(
    private etabService: EtablissementService,
    private reservations: ReservationService,
    private uploader: UploadService,
    private gallery: GalleryService,
    private maps: MapsApiService,
    private filterService: FilterService
  ) {}

  ngOnInit(): void {
    this.loadMyAddress();
    this.loadBusinessType(); // va déclencher le chargement des filtres
    this.loadPhotos();
  }

  // ---------- pickers ----------

  openPhotoPicker(input: HTMLInputElement | null | undefined): void {
    if (!input) return;
    input.click();
    console.log('[photos] openPhotoPicker (menuUploadMode=', this.menuUploadMode, ')');
  }

  // Called by main-photos tile (Gestion des photos)
  onClickPhotoTile(input: HTMLInputElement | null | undefined): void {
    if (!this.isEditingPhotos || !input) return;
    this.menuUploadMode = false; // normal photos
    this.openPhotoPicker(input);
  }

  // Called by menu-photos tile (Documents / Photos de menu)
  onClickMenuTile(input: HTMLInputElement | null | undefined): void {
    if (!this.isEditingDocs || !input) return;
    this.menuUploadMode = true; // menu photos
    this.openPhotoPicker(input);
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
        this.description       = (addr as any)?.description ?? this.description;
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

  // All fields are auto-filled from Google Maps
  const payload: UpdateAddressPayload = {
    streetName: (this.streetName || '').trim(),
    addressComplement: (this.addressComplement || '').trim() || null,
    country: (this.country || '').trim(),
    postalCode: (this.postalCode || '').trim(),
    city: (this.city || '').trim()
  } as any;

  // Only street is mandatory (Google always fills the rest)
  if (!payload.streetName) {
    this.errorMsg = 'Veuillez choisir une adresse valide depuis la liste.';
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


  // autocomplete query on user typing
  searchAddress(ev: { query: string }) {
    const q = (ev?.query || '').trim();
    if (q.length < 3) { this.addressSuggestions = []; return; }

    this.maps.autocomplete(q, 'geocode', 'fr', 'tn').subscribe({
      next: (res) => this.addressSuggestions = res?.predictions ?? [],
      error: () => this.addressSuggestions = []
    });
  }

  // on select -> fetch details, fill fields
 onAddressSelected(pred: PlacePrediction) {
  if (!pred?.place_id) return;

  this.maps.placeDetails(pred.place_id, 'fr').subscribe({
    next: (res) => {
      const r = res?.result;
      if (!r) return;

      // Full formatted address → street
      this.streetName = r.formatted_address || pred.description || this.streetName;

      // Google components
      const ac = r.address_components || [];

      const get = (...types: string[]) =>
        ac.find(c => types.every(t => c.types.includes(t)))?.long_name || '';

      // CITY
      this.city =
        get('locality') ||
        get('administrative_area_level_2') ||
        get('administrative_area_level_1') ||
        get('postal_town') ||
        this.city;

      // POSTAL CODE
      this.postalCode =
        get('postal_code') ||
        this.postalCode;

      // COUNTRY
      this.country =
        get('country') ||
        this.country;

      // OPTIONAL: clean CP / City formatting
      if (this.city) this.city = this.city.trim();
      if (this.postalCode) this.postalCode = this.postalCode.trim();
      if (this.country) this.country = this.country.trim();

      // End Google session
      this.maps.newSession();
    },
    error: () => {}
  });
}


  // ---------- Photos edit ----------

  finishPhotosEdit(): void {
    this.isEditingPhotos = false;

    // 1️⃣ Send full new ordering
    const orderedIds = this.images.map(p => p.id);
    this.gallery.reorder(orderedIds).subscribe({
      next: () => {
        // 2️⃣ Find primary photo
        const primary = this.images.find(p => p.primary);
        if (!primary) return;

        // 3️⃣ Send primary change
        this.gallery.updatePrimary(primary.id).subscribe({
          next: () => this.loadPhotos(),
          error: (err) => console.error('[set primary] failed', err)
        });
      },
      error: (err) => console.error('[reorder] failed', err)
    });
  }

  finishDocsEdit(): void {
    this.isEditingDocs = false;
  }

  // ---------- BusinessType / Filtres ----------

  private loadBusinessType(): void {
    this.reservations.getBookingOptionsMine().subscribe({
      next: (opts: BookingOptionsDto) => {
        const raw =
          (opts as any)?.businessType ??
          (opts as any)?.business_type ??
          (opts as any)?.type ?? '';

        const bt = String(raw).toUpperCase();
        this.isRestaurant = bt === 'RESTAURANT';

        if (bt === 'RESTAURANT' || bt === 'SPA' || bt === 'ACTIVITY') {
          this.businessType = bt as BusinessTypeCode;
          this.loadFilters();
        } else {
          this.businessType = '';
        }
      },
      error: (err) => {
        console.error('[Sidebar] booking-options mine failed', err);
        this.isRestaurant = false;
        this.businessType = '';
      }
    });
  }

  private loadFilters(): void {
    if (!this.businessType) return;

    // options disponibles pour ce type d'établissement
    this.filterService.getOptions(this.businessType as BusinessTypeCode).subscribe({
      next: (groups) => {
        this.filterGroups = groups || [];
      },
      error: (err) => {
        console.error('[filters] getOptions failed', err);
        this.filterGroups = [];
      }
    });

    // filtres déjà choisis
      this.filterService.getMyFilters().subscribe({
        next: (groups) => {
          const ids: number[] = [];

          (groups || []).forEach((g: any) => {
            (g.options || []).forEach((opt: any) => {
              ids.push(opt.id);
            });
          });

          this.selectedFilterIds = new Set(ids);
        },
      error: (err) => {
        console.error('[filters] getMyFilters failed', err);
        this.selectedFilterIds.clear();
      }
    });
  }

  openFilters(): void {
  if (!this.isEditingAbout) return;

  // copy selected filters into the draft buffer
  this.draftFilterIds = new Set(this.selectedFilterIds);

  this.filterDialog = true;
}


 isFilterSelected(id: number): boolean {
  return this.draftFilterIds.has(Number(id));
}


 toggleFilter(option: FilterOption): void {
  const id = Number(option.id);
  if (this.draftFilterIds.has(id)) {
    this.draftFilterIds.delete(id);
  } else {
    this.draftFilterIds.add(id);
  }
}


  resetFilters(): void {
    this.draftFilterIds.clear();
  }

  getFilteredOptions(group: FilterGroupResponse): FilterOption[] {
    const q = this.filterSearchTerm.trim().toLowerCase();
    const opts = group.options || [];
    if (!q) return opts;
    return opts.filter(o => (o.libelle || '').toLowerCase().includes(q));
  }

  mapGroupLabel(groupCode: string): string {
    switch (groupCode) {
      case 'CUISINE': return 'Type de cuisine';
      case 'REGIME_ALIMENTAIRE': return 'Régime alimentaire';
      case 'CADRE_AMBIANCE': return 'Cadre & ambiance';
      case 'ACTIVITE': return 'Activités';
      case 'ENVIRONNEMENT': return 'Environnement';
      case 'PRESTATION': return 'Prestations';
      case 'POUR_QUI': return 'Pour qui ?';
      case 'GAMME_PRODUIT': return 'Gamme de produits';
      default: return groupCode;
    }
  }

 saveFilters(): void {
  // Copy draft to real selection, but DO NOT send to backend yet
  this.selectedFilterIds = new Set(this.draftFilterIds);

  this.filterDialog = false;
}

  // ---------- About ----------

  get overLimit(): boolean { return (this.description?.length || 0) > this.charLimit; }

  onDescChange(_: string) { this.errorMsg = ''; this.successMsg = ''; }

  saveDescription(): void {
    if (!this.isEditingAbout) return;
    this.errorMsg = '';
    this.successMsg = '';

    const desc = (this.description || '').trim();
    if (!desc) { this.errorMsg = 'La description ne peut pas être vide.'; return; }
    if (desc.length > this.charLimit) { this.errorMsg = `La description dépasse ${this.charLimit} caractères.`; return; }
    
    this.filterService.updateMyFilters(Array.from(this.selectedFilterIds)).subscribe({
    next: () => console.log('Filters saved'),
    error: (err) => console.error('[updateMyFilters failed]', err)
  });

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

  // ---------- Photos (main gallery) ----------

  loadPhotos(): void {
    this.gallery.list().subscribe({
      next: (items) => {
        const all = (items || []).map((it) => ({
          id: it.id,
          url: it.url,
          caption: it.caption ?? null,
          primary: !!it.primary,
          sortIndex: Number(it.sortIndex ?? 0),
          menuPhoto: (it as any).menuPhoto ? true : false,
        }));

        // split normal vs menu
        this.images = all.filter(p => !p.menuPhoto);
        this.menuImages = all.filter(p => p.menuPhoto);

        const map: Record<number, string> = {};
        all.forEach(p => map[p.id] = p.caption ?? '');
        this.captionDraft = map;
      },
      error: (err) => console.error('[gallery.list] failed', err)
    });
  }

  setMenuPhoto(photo: PhotoItem): void {
    const next = !(photo as any).menuPhoto;
    this.gallery.setMenuPhoto(photo.id, next).subscribe({
      next: () => this.loadPhotos(),
      error: (err) => console.error('[setMenuPhoto] failed', err),
    });
  }

  // ---------- Upload from both sections (photos + menu photos) ----------

  onChooseFiles(ev: Event): void {
    const input = ev.target as HTMLInputElement | null;
    const files = input?.files;
    if (!files || files.length === 0) return;

    const isMenu = this.menuUploadMode; // snapshot of mode for this batch

    from(Array.from(files)).pipe(
      concatMap(file =>
        this.uploader.uploadImage(file).pipe(
          concatMap((up: UploadResponse) =>
            this.gallery.add({
              storageKey: up.storageKey,
              originalFileName: up.originalFileName,
              contentType: up.contentType,
              width: up.width,
              height: up.height,
              caption: null
            })
          )
        )
      ),
      finalize(() => {
        this.loadPhotos();
        if (input) input.value = '';
        this.menuUploadMode = false; // reset mode after batch
      })
    ).subscribe({
      next: (photo: any) => {
        // If coming from Documents (Photos de menu), mark as menu photo via dedicated endpoint
        if (isMenu && photo && photo.id) {
          this.gallery.setMenuPhoto(photo.id, true).subscribe({
            error: (err) => console.error('[setMenuPhoto after upload] failed', err)
          });
        }
      },
      error: (err) => console.error('Upload/Add failed', err)
    });
  }

  saveCaption(photo: PhotoItem): void {
    const newCap = (this.captionDraft[photo.id] ?? '').trim();
    this.gallery.updateCaption(photo.id, newCap || null).subscribe({
      next: () => { photo.caption = newCap || null; },
      error: (err) => console.error('[updateCaption] failed', err)
    });
  }

  setPrimary(photo: PhotoItem): void {
    this.gallery.updatePrimary(photo.id).subscribe({
      next: () => this.loadPhotos(),
      
      error: (err) => console.error('[setPrimaryPhoto] failed', err),
    });
        photo.primary = true;

  }

  removePhoto(photo: PhotoItem): void {
    this.gallery.delete(photo.id).subscribe({
      next: () => this.loadPhotos(),
      error: (err) => console.error('[delete] failed', err)
    });
  }

  moveUp(photo: PhotoItem): void {
    const idx = this.images.findIndex(p => p.id === photo.id);
    if (idx <= 0) return;

    const arr = [...this.images];
    [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
    this.images = arr.map((p, i) => ({ ...p, sortIndex: i }));
  }

  moveDown(photo: PhotoItem): void {
    const idx = this.images.findIndex(p => p.id === photo.id);
    if (idx === -1 || idx >= this.images.length - 1) return;

    const arr = [...this.images];
    [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
    this.images = arr.map((p, i) => ({ ...p, sortIndex: i }));
  }
}
