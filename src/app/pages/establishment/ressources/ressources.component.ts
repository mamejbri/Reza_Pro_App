import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CheckboxModule } from 'primeng/checkbox';
import { PaginatorModule } from 'primeng/paginator'; // ✅ ADD THIS
import {
  RessourceDTO,
  CreateRessourceRequest,
  UpdateRessourceRequest,
  RessourceService
} from '../../../service/ressource.service';

@Component({
  selector: 'app-ressources',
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
    PaginatorModule
  ],
  providers: [ConfirmationService],
  templateUrl: './ressources.component.html',
  styleUrl: './ressources.component.scss'
})
export class RessourcesComponent implements OnInit {
  resourceDialogVisible = false;
  infoDialog = false;
  newEntry = false;

  resources: RessourceDTO[] = [];
  currentResource: CreateRessourceRequest | UpdateRessourceRequest = { nom: '', quantite: 0, description: '' };

  // Pagination
  totalElements = 0;
  page = 0;
  size = 10;

  constructor(
    private confirmationService: ConfirmationService,
    private ressourceService: RessourceService
  ) {}

  ngOnInit() {
    this.loadResources();
  }

  loadResources() {
    this.ressourceService.list(this.page, this.size, 'id,desc').subscribe({
      next: (data) => {
        this.resources = data.content;
        this.totalElements = data.totalElements;
      },
      error: (err) => console.error(err)
    });
  }

  onPageChange(event: any) {
    this.page = event.page;
    this.size = event.rows;
    this.loadResources();
  }

  showResourceDialog(type: 'new' | 'edit', resource?: RessourceDTO) {
    this.resourceDialogVisible = true;
    if (type === 'new') {
      this.newEntry = true;
      this.currentResource = { nom: '', quantite: 0, description: '' };
    } else {
      this.newEntry = false;
      this.currentResource = { ...resource! };
    }
  }

  saveResource() {
  if (this.newEntry) {
    this.ressourceService.create(this.currentResource as CreateRessourceRequest).subscribe({
      next: () => {
        this.loadResources();
        this.closeDialog();
      },
      error: (err) => console.error(err)
    });
  } else {
    const id = (this.currentResource as RessourceDTO).id;
    if (id == null) return; // ✅ check for undefined/null
    this.ressourceService.update(id, this.currentResource as UpdateRessourceRequest).subscribe({
      next: () => {
        this.loadResources();
        this.closeDialog();
      },
      error: (err) => console.error(err)
    });
  }
}

onDelete(resource: RessourceDTO) {
  this.confirmationService.confirm({
    accept: () => {
      if (resource.id == null) return; // ✅ number now
      this.ressourceService.delete(resource.id).subscribe({
        next: () => this.loadResources(),
        error: (err) => console.error(err)
      });
    }
  });
}


  closeDialog() {
    this.resourceDialogVisible = false;
  }
}
