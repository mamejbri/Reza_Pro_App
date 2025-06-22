import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  selector: 'app-collaborateur',
  imports: [CommonModule, FormsModule, ConfirmDialog, Dialog, ButtonModule, InputTextModule, RadioButtonModule, CheckboxModule],
  providers: [ConfirmationService],
  templateUrl: './collaborateur.component.html',
  styleUrl: './collaborateur.component.scss'
})
export class CollaborateurComponent {
  collaboratorDialogVisible: boolean = false;
  notificationActive: boolean = false;
  newEntry: boolean = false;

  collaborators: any[] = [
    { name: 'Collaborateur 1', key: 'Collaborateur 1' },
    { name: 'Collaborateur 2', key: 'Collaborateur 2' },
    { name: 'Collaborateur 3', key: 'Collaborateur 3' },
    { name: 'Collaborateur 4', key: 'Collaborateur 4' },
  ];

  constructor(private confirmationService: ConfirmationService) { }

  onDelete() {
    this.confirmationService.confirm({
      accept: () => {
        console.log('deleted');
      },
      reject: () => {
        console.log('cancelled');
      },
    });
  }

  showCollaboratorDialog(type: string) {
    this.collaboratorDialogVisible = true;
    if (type === 'new') {
      this.newEntry = true;
    } else {
      this.newEntry = false;
    }
  }

  closeDialog() {
    this.collaboratorDialogVisible = false;
  }
}
