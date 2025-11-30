import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ChipsModule } from 'primeng/chips';
import { DropdownModule } from 'primeng/dropdown';
import { InputSwitchModule } from 'primeng/inputswitch';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Dialog } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { DatePicker } from 'primeng/datepicker';
import { Textarea } from 'primeng/textarea';
import { WhatsAppService } from '../../service/whatsapp.service';
import { HistoryItem, MessageHistoryService } from '../../service/message-history.service';

// If HttpClientModule isn't provided globally, you can import it here:
// import { HttpClientModule } from '@angular/common/http';

type TabKey = 'sms' | 'email' | 'history';

interface HistoryRow {
  id: string;
  type: 'SMS' | 'Email';
  title: string;
  sentAt: string; // ISO
  status: 'Draft' | 'Sent' | 'Scheduled' | 'Failed';
  stats?: { sent?: number; delivered?: number; opened?: number; clicked?: number };
}

@Component({
  selector: 'app-sms-email',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    ButtonModule, InputTextModule, ChipsModule,
    DropdownModule, InputSwitchModule, TableModule, TagModule,
    TooltipModule
],
  templateUrl: './sms-email.component.html',
  styleUrls: ['./sms-email.component.scss']
})
export class SmsEmailComponent {
 history: HistoryItem[] = [];
  loading = false;

  constructor(private svc: MessageHistoryService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.svc.getHistory().subscribe({
      next: (res) => {
        this.history = res.content ?? [];
        this.loading = false;
      },
      error: () => {
        this.history = [];
        this.loading = false;
      }
    });
  }

  delete(id: number): void {
    if (!confirm('Supprimer cet élément ?')) return;
    this.svc.delete(id).subscribe({
      next: () => this.load(),
      error: () => alert('Échec de suppression')
    });
  }

}
