import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendaMainComponent } from './agenda-main/agenda-main.component';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule, AgendaMainComponent],
  templateUrl: './agenda.component.html',
  styleUrls: ['./agenda.component.scss'],
})
export class AgendaComponent {}
