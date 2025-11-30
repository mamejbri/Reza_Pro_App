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

type CatWithPrestations = PrestationCategorieDTO & {
  prestations?: PrestationRequest[];
  archivedPrestations?: PrestationRequest[];
};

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
  templateUrl: './config-agenda.component.html',
  styleUrl: './config-agenda.component.scss'
})
export class ConfigAgendaComponent implements OnInit {

  /** =================== Categories =================== */
  categoryDialogVisible = false;
  nom = '';
  description = '';
  loading = false;
  errorMsg = '';
  categories: CatWithPrestations[] = [];
  private editingCategoryId: number | null = null;

  /** =================== Prestations =================== */
  @Input() prestationDialogVisible = false;
  @Input() newEntry = true;

  // mode: actifs ou historiques
  showArchived = false;

  // for edit
  private editingPrestationId: number | null = null;
  private editingPrestationCategoryId: number | null = null;

  /** form fields */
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

  /** category select (id) */
  selectedCategorieId?: number;

  /** collaborators & resources */
  collaborators: { id: number; name: string }[] = [];
  resources: { id: number; name: string }[] = [];
  selectedCollaborators: number[] = [];
  selectedResources: number[] = [];

  constructor(
    private confirmationService: ConfirmationService,
    private pcService: PrestationCategorieService,
    private collaborateurService: CollaborateurService,
    private ressourceService: RessourceService,
    private prestationService: PrestationService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  /** =================== Toggle actif / historique =================== */

  toggleArchived() {
    this.showArchived = !this.showArchived;
  }

  /** =================== Categories =================== */

  loadCategories() {
    this.loading = true;
    this.errorMsg = '';

    this.pcService.listMine(0, 50, 'id,desc').subscribe({
      next: (page) => {
        // only MY categories come from /me
        this.categories = page.content.map(c => ({ ...c, prestations: [], archivedPrestations: [] }));
        this.loading = false;

        // hydrate prestations per category
        this.categories.forEach(c => this.loadPrestationsForCategory(c.id));
      },
      error: (err) => {
        this.errorMsg = 'Impossible de charger vos catégories.';
        console.error('Load my categories error', err);
        this.loading = false;
      }
    });
  }

  loadPrestationsForCategory(categorieId: number) {
    this.prestationService.getByCategorie(categorieId).subscribe({
      next: (list) => {
        const cat = this.categories.find(c => c.id === categorieId);
        if (cat) {
          const all = list ?? [];
          cat.prestations = all.filter(p => !p.hidden);        // actifs
          cat.archivedPrestations = all.filter(p => p.hidden); // archivés
        }
      },
      error: err => console.error('Load prestations failed for category', categorieId, err)
    });
  }

  onDelete(id: number) {
    this.confirmationService.confirm({
      accept: () => {
        this.pcService.delete(id).subscribe({
          next: () => this.loadCategories(),
          error: (err) => console.error('[delete] failed', err)
        });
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

  saveCategoryAndClose() {
    // CREATE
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

    // UPDATE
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

    this.categoryDialogVisible = false;
  }

  /** =================== Prestations =================== */

  // open NEW
  showPrestationDialog(mode: 'new', pre?: never) {
    this.newEntry = true;
    this.editingPrestationId = null;
    this.editingPrestationCategoryId = null;

    this.resetPrestationForm();

    // load collaborators/resources on open
    this.loadCollaboratorsAndResources();

    this.prestationDialogVisible = true;
  }

  // open EDIT
  editPrestation(prestation: PrestationRequest) {
    this.newEntry = false;
    this.editingPrestationId = prestation.id;
    this.editingPrestationCategoryId = prestation.categorieId ?? null;

    // prefill form
    this.p_nom = prestation.nom ?? '';
    this.p_description = prestation.description ?? '';
    this.durationMinutes = prestation.durationMinutes ?? undefined;
    this.preparationTimeMinutes = prestation.preparationTimeMinutes ?? undefined;
    this.selectedCategorieId = prestation.categorieId;

    // price mode derive
    if (prestation.prixFixe != null) {
      this.priceMode = 'fixe';
      this.prixFixe = Number(prestation.prixFixe);
      this.prixMin = undefined;
      this.prixMax = undefined;
    } else if (prestation.prixMin != null || prestation.prixMax != null) {
      this.priceMode = 'range';
      this.prixMin = prestation.prixMin != null ? Number(prestation.prixMin) : undefined;
      this.prixMax = prestation.prixMax != null ? Number(prestation.prixMax) : undefined;
      this.prixFixe = undefined;
    } else {
      this.priceMode = 'devis';
      this.prixFixe = undefined;
      this.prixMin = undefined;
      this.prixMax = undefined;
    }

    // we can’t pre-select collaborators/resources ids unless backend returns them.
    this.selectedCollaborators = [];
    this.selectedResources = [];

    // load collaborators/resources on open
    this.loadCollaboratorsAndResources();

    this.prestationDialogVisible = true;
  }

  private resetPrestationForm() {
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
  }

  private loadCollaboratorsAndResources() {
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
  }

  private buildPrestationPayload(): PrestationRequest {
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

    let prixFixe: number | undefined;
    let prixMin: number | undefined;
    let prixMax: number | undefined;

    if (this.priceMode === 'fixe') {
      prixFixe = this.prixFixe ?? 0;
    } else if (this.priceMode === 'range') {
      prixMin = this.prixMin ?? 0;
      prixMax = this.prixMax ?? 0;
    } else {
      prixFixe = undefined;
      prixMin = undefined;
      prixMax = undefined;
    }

    return {
      id: this.editingPrestationId ?? 0,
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
      ressourcesIds: this.selectedResources,
    };
  }

  /** CREATE or UPDATE */
  savePrestation() {
    const body = this.buildPrestationPayload();

    if (!body.nom) {
      this.errorMsg = 'Le nom de la prestation est obligatoire.';
      return;
    }
    if (this.priceMode === 'range' && (body.prixMin ?? 0) > (body.prixMax ?? 0)) {
      this.errorMsg = 'Le prix min ne peut pas dépasser le prix max.';
      return;
    }
    if (!body.categorieId) {
      this.errorMsg = 'Veuillez sélectionner une catégorie.';
      return;
    }

    this.errorMsg = '';

    // CREATE
    if (this.newEntry) {
      const catId = body.categorieId!;
      this.prestationService.create(body).subscribe({
        next: () => {
          this.prestationDialogVisible = false;
          this.loadPrestationsForCategory(catId);
        },
        error: (err) => {
          console.error('Création prestation échouée', err);
          this.errorMsg = 'Création de la prestation échouée.';
        }
      });
      return;
    }

    // UPDATE
    if (!this.newEntry && this.editingPrestationId != null) {
      const catIdToRefresh = body.categorieId ?? this.editingPrestationCategoryId ?? undefined;
      this.prestationService.update(this.editingPrestationId, body).subscribe({
        next: () => {
          this.prestationDialogVisible = false;
          if (catIdToRefresh) this.loadPrestationsForCategory(catIdToRefresh);
        },
        error: (err) => {
          console.error('Mise à jour prestation échouée', err);
          this.errorMsg = 'Mise à jour de la prestation échouée.';
        }
      });
    }
  }

  /** ARCHIVE (remplace SUPPRIMER dans la vue active) */
  archivePrestation(id: number, categorieId?: number) {
    this.confirmationService.confirm({
      message: 'Archiver cette prestation ? Elle sera déplacée dans l’historique.',
      accept: () => {
        this.prestationService.archive(id).subscribe({
          next: () => {
            if (categorieId) this.loadPrestationsForCategory(categorieId);
          },
          error: (err) => {
            console.error('Archivage échoué', err);
            this.errorMsg = 'Archivage de la prestation échouée.';
          }
        });
      }
    });
  }

  /** RESTORE (depuis l’historique) */
  restorePrestation(id: number, categorieId?: number) {
    this.confirmationService.confirm({
      message: 'Restaurer cette prestation ? Elle réapparaîtra dans la liste active.',
      accept: () => {
        this.prestationService.restore(id).subscribe({
          next: () => {
            if (categorieId) this.loadPrestationsForCategory(categorieId);
          },
          error: (err) => {
            console.error('Restauration échouée', err);
            this.errorMsg = 'Restauration de la prestation échouée.';
          }
        });
      }
    });
  }

  /** DELETE DEFINITIF (utilisé depuis l’historique) */
  deletePrestation(id: number, categorieId?: number) {
    this.confirmationService.confirm({
      message: 'Supprimer définitivement cette prestation ? Cette action est irréversible.',
      accept: () => {
        this.prestationService.delete(id).subscribe({
          next: () => {
            if (categorieId) this.loadPrestationsForCategory(categorieId);
          },
          error: (err) => {
            console.error('Suppression échouée', err);
            this.errorMsg = 'Suppression de la prestation échouée.';
          }
        });
      }
    });
  }

  /** Helpers for display */
  formatDuration(min?: number | null): string {
    if (!min && min !== 0) return '';
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}h${m ?? 0}` : `${m ?? 0}min`;
  }

  formatPrice(p: PrestationRequest): string {
    if (p?.prixFixe != null) return `${p.prixFixe}`;
    if (p?.prixMin != null) return `${p.prixMin}`;
    return '';
  }

  /** Close both dialogs helper for old button */
  closeDialog() {
    this.categoryDialogVisible = false;
    this.prestationDialogVisible = false;
  }
}
