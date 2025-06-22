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
  selector: 'app-ressources',
  imports: [CommonModule, FormsModule, ConfirmDialog, Dialog, ButtonModule, InputTextModule, RadioButtonModule, CheckboxModule],
  providers: [ConfirmationService],
  templateUrl: './ressources.component.html',
  styleUrl: './ressources.component.scss'
})
export class RessourcesComponent {
  resourceDialogVisible: boolean = false;
  notificationActive: boolean = false;
  newEntry: boolean = false;

  resources: any[] = [
    { name: 'Resource 1', quantity: 1, key: 'Resource 1' },
    { name: 'Resource 2', quantity: 4, key: 'Resource 2' },
    { name: 'Resource 3', quantity: 3, key: 'Resource 3' },
    { name: 'Resource 4', quantity: 1, key: 'Resource 4' },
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

  showResourceDialog(type: string) {
    this.resourceDialogVisible = true;
    if (type === 'new') {
      this.newEntry = true;
    } else {
      this.newEntry = false;
    }
  }

  closeDialog() {
    this.resourceDialogVisible = false;
  }
}
