import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { DatePicker } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Dialog } from 'primeng/dialog';

type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Void';

interface InvoiceRow {
  id: string;
  number: string;           // e.g. INV-2025-0012
  customer: string;
  issueDate: string;        // 'YYYY-MM-DD'
  dueDate: string;          // 'YYYY-MM-DD'
  status: InvoiceStatus;
  amount: number;           // total with tax
  balance: number;          // remaining to pay
}

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    ButtonModule, InputTextModule, DropdownModule, DatePicker,
    TableModule, TagModule, Dialog,
    CurrencyPipe, DatePipe
  ],
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss']
})
export class InvoicesComponent {
  // --------- Filters
  q = '';
  status?: InvoiceStatus | null = null;
  dateRange?: Date[] | null = null;

  statusOptions: { label: string; value: InvoiceStatus | null }[] = [
    { label: 'Tous les statuts', value: null },
    { label: 'Brouillon', value: 'Draft' },
    { label: 'Envoyée', value: 'Sent' },
    { label: 'Payée', value: 'Paid' },
    { label: 'En retard', value: 'Overdue' },
    { label: 'Annulée', value: 'Void' }
  ];

  // --------- Data (mock for now)
  rows: InvoiceRow[] = [
    { id: '1', number: 'INV-2025-0012', customer: 'Sarah Larbi', issueDate: '2025-08-10', dueDate: '2025-08-20', status: 'Sent', amount: 180.00, balance: 180.00 },
    { id: '2', number: 'INV-2025-0013', customer: 'Studio Rive', issueDate: '2025-08-11', dueDate: '2025-08-18', status: 'Overdue', amount: 320.00, balance: 320.00 },
    { id: '3', number: 'INV-2025-0014', customer: 'Youssef Ben', issueDate: '2025-08-12', dueDate: '2025-08-19', status: 'Paid', amount: 95.00, balance: 0.00 },
    { id: '4', number: 'INV-2025-0015', customer: 'Claire Dupond', issueDate: '2025-08-13', dueDate: '2025-08-25', status: 'Draft', amount: 145.00, balance: 145.00 },
    { id: '5', number: 'INV-2025-0016', customer: 'Luna Esthétique', issueDate: '2025-08-15', dueDate: '2025-08-30', status: 'Sent', amount: 210.00, balance: 210.00 }
  ];

  // --------- Derived metrics
  get totalCount(): number { return this.filtered.length; }
  get unpaidCount(): number { return this.filtered.filter(r => r.status === 'Sent' || r.status === 'Overdue').length; }
  get overdueCount(): number { return this.filtered.filter(r => r.status === 'Overdue').length; }
  get totalAmount(): number { return this.filtered.reduce((s, r) => s + r.amount, 0); }

  // --------- Filtering
  get filtered(): InvoiceRow[] {
    let data = [...this.rows];

    // search
    const q = this.q.trim().toLowerCase();
    if (q) {
      data = data.filter(r =>
        r.number.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q)
      );
    }

    // status
    if (this.status) {
      data = data.filter(r => r.status === this.status);
    }

    // date range (issueDate within range)
    if (this.dateRange?.length === 2 && this.dateRange[0] && this.dateRange[1]) {
      const [from, to] = this.dateRange;
      const fromMs = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
      const toMs = new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59, 999).getTime();
      data = data.filter(r => {
        const ms = new Date(r.issueDate + 'T00:00:00').getTime();
        return ms >= fromMs && ms <= toMs;
      });
    }

    return data;
  }

  // --------- UI helpers
  statusSeverity(s: InvoiceStatus): 'info' | 'success' | 'warning' | 'danger' | 'secondary' {
    switch (s) {
      case 'Draft': return 'secondary';
      case 'Sent': return 'info';
      case 'Paid': return 'success';
      case 'Overdue': return 'danger';
      case 'Void': return 'warning';
    }
  }

  // --------- Preview dialog
  previewVisible = false;
  selected?: InvoiceRow | null = null;

  openPreview(row: InvoiceRow) {
    this.selected = row;
    this.previewVisible = true;
  }
  closePreview() {
    this.previewVisible = false;
    this.selected = null;
  }

  // --------- Actions (wire later)
  createInvoice() {
    // TODO: navigate to a creation wizard or open a drawer
    console.log('Create invoice…');
  }
  send(row: InvoiceRow) {
    // TODO: call backend to send email
    console.log('Send invoice', row.id);
  }
  download(row: InvoiceRow) {
    // TODO: fetch PDF blob
    console.log('Download invoice', row.id);
  }
  markPaid(row: InvoiceRow) {
    // TODO: call backend to mark as paid
    console.log('Mark paid', row.id);
  }
}
