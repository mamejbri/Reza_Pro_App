import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';

import {
  CollaborateurDTO,
  CollaborateurService,
  CreateCollaborateurRequest,
  UpdateCollaborateurRequest
} from '../../../service/collaborateur.service';

@Component({
  selector: 'app-collaborateur',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ConfirmDialog,
    Dialog,
    ButtonModule,
    InputTextModule,
    CheckboxModule
  ],
  providers: [ConfirmationService],
  templateUrl: './collaborateur.component.html',
  styleUrls: ['./collaborateur.component.scss']
})
export class CollaborateurComponent implements OnInit {
  collaboratorDialogVisible = false;
  newEntry = false;

  // form fields
  prenom = '';
  nom = '';
  email = '';
  notification = false;

  // data
  collaborators: CollaborateurDTO[] = [];
  loading = false;
  errorMsg = '';

  // selection for edit/delete
  currentEditing: CollaborateurDTO | null = null;
  toDelete: CollaborateurDTO | null = null;

  constructor(
    private confirmationService: ConfirmationService,
    private collabService: CollaborateurService
  ) {}

  ngOnInit(): void {
    this.loadCollaborateurs();
  }

  // === LOAD ==========================================================
  loadCollaborateurs(): void {
    this.loading = true;
    this.errorMsg = '';
    this.collabService.list(0, 50, 'id,desc').subscribe({
      next: (page: any) => {
        // backend may return Page or plain array
        this.collaborators = page?.content ?? page ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Impossible de charger les collaborateurs.';
        console.error('loadCollaborateurs error', err);
      }
    });
  }

  // === DIALOGS =======================================================
  showCollaboratorDialog(type: 'new' | 'edit', collab?: CollaborateurDTO): void {
    this.collaboratorDialogVisible = true;

    if (type === 'new') {
      this.newEntry = true;
      this.currentEditing = null;
      this.prenom = '';
      this.nom = '';
      this.email = '';
      this.notification = false;
    } else {
      this.newEntry = false;
      this.currentEditing = collab ?? null;
      if (this.currentEditing) {
        this.prenom = this.currentEditing.prenom ?? '';
        this.nom = this.currentEditing.nom ?? '';
        this.email = this.currentEditing.email ?? '';
        this.notification = !!this.currentEditing.notification;
      }
    }
  }

  closeDialog(): void {
    const prenom = this.prenom.trim();
    const nom = this.nom.trim();
    const email = this.email.trim();

    if (this.newEntry) {
      const payload: CreateCollaborateurRequest = {
        prenom,
        nom,
        email,
        notification: this.notification
      };
      this.collabService.create(payload).subscribe({
        next: () => {
          this.loadCollaborateurs();
          this.resetDialog();
        },
        error: (err) => {
          console.error('create collaborator error', err);
          this.errorMsg = 'Création échouée.';
        }
      });
    } else if (this.currentEditing) {
      const payload: UpdateCollaborateurRequest = {
        prenom,
        nom,
        email,
        notification: this.notification
      };
      this.collabService.update(this.currentEditing.id, payload).subscribe({
        next: () => {
          this.loadCollaborateurs();
          this.resetDialog();
        },
        error: (err) => {
          console.error('update collaborator error', err);
          this.errorMsg = 'Mise à jour échouée.';
        }
      });
    } else {
      this.resetDialog();
    }
  }

  private resetDialog(): void {
    this.collaboratorDialogVisible = false;
    this.currentEditing = null;
    this.prenom = '';
    this.nom = '';
    this.email = '';
    this.notification = false;
  }

  // === DELETE ========================================================
  onDelete(collab: CollaborateurDTO): void {
    this.toDelete = collab;
    this.confirmationService.confirm({
      accept: () => {
        if (!this.toDelete) return;
        this.collabService.delete(this.toDelete.id).subscribe({
          next: () => {
            this.loadCollaborateurs();
            this.toDelete = null;
          },
          error: (err) => {
            console.error('delete collaborator error', err);
            this.errorMsg = 'Suppression échouée.';
          }
        });
      },
      reject: () => {
        this.toDelete = null;
      }
    });
  }
}
