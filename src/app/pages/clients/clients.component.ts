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
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';

@Component({
  selector: 'app-clients',
  imports: [CommonModule, FormsModule, ConfirmDialog, Dialog, ButtonModule, InputTextModule, RadioButtonModule, CheckboxModule, IconField, InputIcon],
  providers: [ConfirmationService],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss'
})
export class ClientsComponent {
  resourceDialogVisible: boolean = false;
  type: boolean = false;
  newEntry: boolean = false;
  reserve: boolean = false;

  search: string = '';

  resources: any[] = [
    { name: 'Client n°1', phone: '06 06 06 06 06', email: 'email@domaine.ma', key: 'Client 1' },
    { name: 'Client n°2', phone: '06 06 06 06 06', email: 'email@domaine.ma', key: 'Client 2' },
    { name: 'Client n°3', phone: '06 06 06 06 06', email: 'email@domaine.ma', key: 'Client 3' },
    { name: 'Client n°4', phone: '06 06 06 06 06', email: 'email@domaine.ma', key: 'Client 4' },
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
