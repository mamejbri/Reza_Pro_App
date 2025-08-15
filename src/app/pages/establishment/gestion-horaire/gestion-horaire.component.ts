import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DropdownModule } from 'primeng/dropdown'; // 👈 add this
@Component({
  selector: 'app-gestion-horaire',
  imports: [CommonModule, FormsModule, ButtonModule, DatePicker, InputTextModule, RadioButtonModule,DropdownModule],
  templateUrl: './gestion-horaire.component.html',
  styleUrl: './gestion-horaire.component.scss'
})
export class GestionHoraireComponent {
  days = [
    { label: 'Lu', fullLabel: 'Lundi', value: 'mon', selected: true, slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Ma', fullLabel: 'Mardi', value: 'tue', selected: true, slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Me', fullLabel: 'Mercredi', value: 'wed', selected: true, slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Je', fullLabel: 'Jeudi', value: 'thu', selected: true, slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Ve', fullLabel: 'Vendredi', value: 'fri', selected: true, slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Sa', fullLabel: 'Samedi', value: 'sat', selected: true, slots: [{ from: '09:00', to: '20:00' }] },
    { label: 'Di', fullLabel: 'Dimanche', value: 'sun', selected: true, slots: [{ from: '09:00', to: '20:00' }] }
  ]
  
  
  ;
unitOptions = [
  { label: 'Min', value: 'min' },
  { label: 'Heure', value: 'hour' },
  { label: 'Jour', value: 'day' },
  { label: 'Mois', value: 'month' }
];


cancelValue: number = 0;
selectedUnit: string = 'min';
selectedUnit1: string = 'min';

  priseRdv: any[] = [];
  cancelRdv: any[] = [];

  toggleDay(day: any) {
    day.selected = !day.selected;
  }

  addTimeSlot(day: any) {
    day.slots.push({ from: '', to: '' });
  }
}
