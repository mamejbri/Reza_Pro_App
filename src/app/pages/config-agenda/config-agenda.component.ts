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
  selector: 'app-config-agenda',
  imports: [CommonModule, FormsModule, ConfirmDialog, Dialog, ButtonModule, InputTextModule, RadioButtonModule, CheckboxModule],
  providers: [ConfirmationService],
  templateUrl: './config-agenda.component.html',
  styleUrl: './config-agenda.component.scss'
})
export class ConfigAgendaComponent {
  categoryDialogVisible: boolean = false;
  prestationDialogVisible: boolean = false;
  newEntry: boolean = false;
  multipleCollaboratorsChecked: boolean = false;
  multipleResourcesChecked: boolean = false;
  
  type = '';
  selectedCollaborators: any[] = [];
  selectedResources: any[] = [];

  collaborators: any[] = [
    { name: 'Collaborateur 1', key: 'Collaborateur 1' },
    { name: 'Collaborateur 2', key: 'Collaborateur 2' },
    { name: 'Collaborateur 3', key: 'Collaborateur 3' },
    { name: 'Collaborateur 4', key: 'Collaborateur 4' },
  ];

  resources: any[] = [
    { name: 'Resource 1', key: 'Resource 1' },
    { name: 'Resource 2', key: 'Resource 2' },
    { name: 'Resource 3', key: 'Resource 3' },
    { name: 'Resource 4', key: 'Resource 4' },
    { name: 'Resource 5', key: 'Resource 5' },
    { name: 'Resource 6', key: 'Resource 6' },
  ];

  categories = [
    {
      name: 'Catégorie 1',
      prestations: [
        { name: 'Prestation 1', duration: '1h20', price: 300 },
        { name: 'Prestation 2', duration: '1h20', price: 300 },
        { name: 'Prestation 3', duration: '1h20', price: 300 },
      ]
    },
    {
      name: 'Catégorie 2',
      prestations: [
        { name: 'Prestation 1', duration: '1h20', price: 300 },
        { name: 'Prestation 2', duration: '1h20', price: 300 },
        { name: 'Prestation 3', duration: '1h20', price: 300 },
      ]
    },
    {
      name: 'Catégorie 3',
      prestations: [
        { name: 'Prestation 1', duration: '1h20', price: 300 },
        { name: 'Prestation 2', duration: '1h20', price: 300 },
        { name: 'Prestation 3', duration: '1h20', price: 300 },
      ]
    }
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

  showCategoryDialog(type: string) {
    this.categoryDialogVisible = true;
    if (type === 'new') {
      this.newEntry = true;
    } else {
      this.newEntry = false;
    }
  }

  showPrestationDialog(type: string) {
    this.prestationDialogVisible = true;
    if (type === 'new') {
      this.newEntry = true;
    } else {
      this.newEntry = false;
    }
  }

  closeDialog() {
    this.categoryDialogVisible = false;
    this.prestationDialogVisible = false;
  }
}
