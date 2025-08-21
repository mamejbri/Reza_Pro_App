import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { DatePicker } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Dialog } from 'primeng/dialog';
import { Abonnement,SubscriptionStatus } from '../../model/abonnement.model';
import { AbonnementService } from '../../service/abonnement.service';


type Row = {
  id: number;
  etablissement: string;
  plan: string;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  billingCycle: 'MENSUEL' | 'ANNUEL';
  amount: number;
  autoRenew: boolean;
  expired: boolean;
};

@Component({
  selector: 'app-invoices', // keeping selector/file names for drop-in ease
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    ButtonModule, InputTextModule, DropdownModule,
    TableModule, TagModule, Dialog,
    DatePipe, TooltipModule
],
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss']
})
export class InvoicesComponent {
   q = '';
  status?: SubscriptionStatus | null = null;
  dateRange?: Date[] | null = null;

  statusOptions = [
    { label: 'Tous les statuts', value: null },
    { label: 'Actif', value: 'ACTIVE' },
    { label: 'Annulé', value: 'CANCELED' },
    { label: 'Expiré', value: 'EXPIRED' },
    { label: 'Essai', value: 'TRIAL' }
  ];

  rows: Abonnement[] = [];
  selected?: Abonnement | null = null;
  previewVisible = false;

  constructor(private service: AbonnementService) {}

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory() {
    this.service.getHistory(0, 50).subscribe(res => {
      this.rows = res.content;
    });
  }

  // derived metrics
  get totalCount(): number { return this.filtered.length; }
  get activeCount(): number { return this.filtered.filter(r => r.status === 'ACTIVE').length; }
  get expiredCount(): number { return this.filtered.filter(r => r.status === 'EXPIRED').length; }
  get totalAmount(): number { return this.filtered.reduce((s, r) => s + (r.billingCycle === 'MENSUEL' ? r.priceMonthly : r.priceAnnual), 0); }

  get filtered(): Abonnement[] {
    let data = [...this.rows];
    const q = this.q.trim().toLowerCase();
    if (q) data = data.filter(r => r.planName.toLowerCase().includes(q));
    if (this.status) data = data.filter(r => r.status === this.status);
    return data;
  }

  statusSeverity(s: SubscriptionStatus): 'info' | 'success' | 'warning' | 'danger' | 'secondary' {
    switch (s) {
      case 'ACTIVE': return 'success';
      case 'CANCELED': return 'warning';
      case 'EXPIRED': return 'danger';
      case 'TRIAL': return 'info';
      default: return 'secondary';
    }
  }

  openPreview(row: Abonnement) {
    this.selected = row;
    this.previewVisible = true;
  }

  closePreview() {
    this.previewVisible = false;
    this.selected = null;
  }

  toggleAutoRenew(row: Abonnement) {
    this.service.toggleAutoRenew(!row.autoRenew).subscribe(updated => {
      row.autoRenew = updated.autoRenew;
    });
  }
}