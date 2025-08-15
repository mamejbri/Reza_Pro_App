import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CheckboxModule } from 'primeng/checkbox';
import { HttpClientModule } from '@angular/common/http';

import {
  CreatePrestationCategorieRequest,
  PrestationCategorieDTO,
  PrestationCategorieService
} from '../../service/prestation-categorie.service';
import { CollaborateurService } from '../../service/collaborateur.service';
import { RessourceService } from '../../service/ressource.service';
import { PrestationRequest, PrestationService } from '../../service/prestation.service';

@Component({
  selector: 'app-config-agenda',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ConfirmDialog,
    Dialog,
    ButtonModule,
    InputTextModule,
    RadioButtonModule,
    CheckboxModule,
    HttpClientModule,
  ],
  providers: [
    ConfirmationService,
    CollaborateurService,
    PrestationCategorieService,
    RessourceService,
    PrestationService
  ],
  templateUrl:'./config-agenda.component.html',
  styleUrl: './config-agenda.component.scss'
})
export class ConfigAgendaComponent implements OnInit {

  /** =================== Categories (existing) =================== */
  categoryDialogVisible = false;
  nom = '';
  description = '';
  loading = false;
  errorMsg = '';
  categories: PrestationCategorieDTO[] = [];
  private editingCategoryId: number | null = null;

  /** =================== Prestations (NEW) =================== */
  @Input()  prestationDialogVisible = false;
  @Input()  newEntry = true;

  /** form core */
  p_nom = '';
  p_description = '';

  /** visibility radio: reservante | affichee | masquee */
  visibilityType: 'reservante' | 'affichee' | 'masquee' = 'reservante';

  /** price mode: fixe | range | devis */
  priceMode: 'fixe' | 'range' | 'devis' = 'fixe';
  prixFixe?: number;
  prixMin?: number;
  prixMax?: number;

  /** durations */
  durationMinutes?: number;
  preparationTimeMinutes?: number;

  /** category select (simple id) */
  selectedCategorieId?: number;

  /** collaborators & resources (loaded when opening dialog) */
  collaborators: { id: number; name: string }[] = [];
  resources: { id: number; name: string }[] = [];
  selectedCollaborators: number[] = [];
  selectedResources: number[] = [];

  /** optional multi-x toggles (kept as-is visually) */
  multipleCollaboratorsChecked = false;
  multipleResourcesChecked = false;

  constructor(
    private confirmationService: ConfirmationService,
    private pcService: PrestationCategorieService,
    private collaborateurService : CollaborateurService,
    private ressourceService: RessourceService,
    private prestationService: PrestationService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  /** =================== Categories =================== */
  loadCategories() {
    this.loading = true;
    this.errorMsg = '';
    this.pcService.list(0, 50, 'id,desc').subscribe({
      next: (page) => {
        this.categories = page.content;
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = 'Impossible de charger les catégories.';
        console.error('Load categories error', err);
        this.loading = false;
      }
    });
  }

  onDelete() {
    this.confirmationService.confirm({
      accept: () => {
        console.log('delete category TODO'); // wire delete() here when ready
      }
    });
  }

  showCategoryDialog(type: 'new' | 'edit', category?: PrestationCategorieDTO) {
    this.newEntry = type === 'new';

    if (this.newEntry) {
      this.editingCategoryId = null;
      this.nom = '';
      this.description = '';
    } else if (category) {
      this.editingCategoryId = category.id;
      this.nom = category.nom ?? '';
      this.description = category.description ?? '';
    }

    this.categoryDialogVisible = true;
  }

  closeDialog() {
    // CREATE category
    if (this.categoryDialogVisible && this.newEntry) {
      const nom = this.nom?.trim();
      const description = this.description?.trim() || undefined;

      if (nom) {
        const payload: CreatePrestationCategorieRequest = { nom, description };
        this.pcService.create(payload).subscribe({
          next: () => {
            this.loadCategories();
            this.nom = '';
            this.description = '';
          },
          error: (err) => {
            console.error('Erreur création catégorie', err);
            this.errorMsg = 'Création de catégorie échouée.';
          }
        });
      }
    }

    // UPDATE category
    if (this.categoryDialogVisible && !this.newEntry && this.editingCategoryId != null) {
      const nom = this.nom?.trim();
      const description = (this.description ?? '').trim();

      if (nom) {
        this.pcService.update(this.editingCategoryId, { nom, description }).subscribe({
          next: () => {
            this.loadCategories();
            this.editingCategoryId = null;
            this.nom = '';
            this.description = '';
          },
          error: (err) => {
            console.error('Erreur MAJ catégorie', err);
            this.errorMsg = 'Mise à jour de catégorie échouée.';
          }
        });
      }
    }

    // finally close both dialogs
    this.categoryDialogVisible = false;
    this.prestationDialogVisible = false;
  }

  /** =================== Prestations =================== */

  showPrestationDialog(type: 'new' | 'edit') {
    this.newEntry = type === 'new';
    // reset form
    this.p_nom = '';
    this.p_description = '';
    this.visibilityType = 'reservante';
    this.priceMode = 'fixe';
    this.prixFixe = undefined;
    this.prixMin = undefined;
    this.prixMax = undefined;
    this.durationMinutes = undefined;
    this.preparationTimeMinutes = undefined;
    this.selectedCategorieId = undefined;
    this.selectedCollaborators = [];
    this.selectedResources = [];

    // load collaborators/resources on open
    this.collaborateurService.list(0, 100, 'id,desc').subscribe({
      next: res => {
        this.collaborators = res.content.map(c => ({
          id: c.id,
          name: `${c.prenom} ${c.nom}`
        }));
      },
      error: err => console.error('Load collaborators failed', err)
    });

    this.ressourceService.list(0, 100, 'id,desc').subscribe({
      next: res => {
        this.resources = res.content.map(r => ({
          id: r.id,
          name: r.nom
        }));
      },
      error: err => console.error('Load resources failed', err)
    });

    this.prestationDialogVisible = true;
  }

  /** Build request body for backend from UI state */
  private buildPrestationPayload(): PrestationRequest {
    // map visibility radio to your flags
    let visible = true;
    let validated = false;
    let hidden = false;
    let showAsUnavailable = false;

    switch (this.visibilityType) {
      case 'reservante':
        visible = true; validated = true; hidden = false; showAsUnavailable = false;
        break;
      case 'affichee':
        visible = true; validated = false; hidden = false; showAsUnavailable = false;
        break;
      case 'masquee':
        visible = false; validated = false; hidden = true; showAsUnavailable = false;
        break;
    }

    // set prices according to priceMode
    let prixFixe: number | undefined;
    let prixMin: number | undefined;
    let prixMax: number | undefined;

    if (this.priceMode === 'fixe') {
      prixFixe = this.prixFixe ?? 0;
    } else if (this.priceMode === 'range') {
      prixMin = this.prixMin ?? 0;
      prixMax = this.prixMax ?? 0;
    } else {
      // devis: no price
      prixFixe = undefined;
      prixMin = undefined;
      prixMax = undefined;
    }

    const payload: PrestationRequest = {
      nom: this.p_nom?.trim(),
      description: this.p_description?.trim(),
      visible,
      validated,
      hidden,
      showAsUnavailable,
      prixFixe,
      prixMin,
      prixMax,
      durationMinutes: this.durationMinutes,
      preparationTimeMinutes: this.preparationTimeMinutes,
      categorieId: this.selectedCategorieId,
      collaborateursIds: this.selectedCollaborators,
      ressourcesIds: this.selectedResources
    };

    return payload;
  }

  savePrestation() {
    const body = this.buildPrestationPayload();

    // minimal validation
    if (!body.nom) {
      this.errorMsg = 'Le nom de la prestation est obligatoire.';
      return;
    }
    if (this.priceMode === 'range' && (body.prixMin ?? 0) > (body.prixMax ?? 0)) {
      this.errorMsg = 'Le prix min ne peut pas dépasser le prix max.';
      return;
    }

    this.errorMsg = '';
    this.prestationService.create(body).subscribe({
      next: () => {
        this.prestationDialogVisible = false;
      },
      error: (err) => {
        console.error('Création prestation échouée', err);
        this.errorMsg = 'Création de la prestation échouée.';
      }
    });
  }
}
