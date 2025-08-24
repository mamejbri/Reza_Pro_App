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
    ButtonModule, InputTextModule, InputTextModule, ChipsModule,
    DropdownModule, InputSwitchModule, TableModule, TagModule,
    Dialog, TooltipModule, DatePicker, Textarea
  ],
  templateUrl: './sms-email.component.html',
  styleUrls: ['./sms-email.component.scss']
})
export class SmsEmailComponent {
  // ---------------- KPIs (static for now)
  smsBalance = 1200;
  emailCredits = 5000;
  deliverabilityPct = 97.2;
  bouncePct = 0.8;

  // ---------------- Tabs
  tab: TabKey = 'sms';
  setTab(t: TabKey) { this.tab = t; }
  isActive(t: TabKey) { return this.tab === t; }

  // ---------------- SMS form
  smsFrom = 'REZA';
  smsTo: string[] = ['+33123456789'];
  smsMessage = '';
  smsSchedule = false;
  smsScheduleAt: Date | null = null;
  smsTestNumber = '';

  currentTime: Date = new Date();

  get smsChars(): number { return this.smsMessage?.length || 0; }
  get smsSegments(): number {
    // Simple GSM-7 assumption: 160 chars per segment
    return this.smsChars === 0 ? 0 : Math.ceil(this.smsChars / 160);
  }

  previewSmsVisible = false;
  openSmsPreview() { this.previewSmsVisible = true; }

  sendSmsTest() {
    console.log('SEND SMS TEST ->', this.smsTestNumber, this.smsMessage);
  }
  sendSmsNow() {
    console.log('SEND SMS NOW ->', { from: this.smsFrom, to: this.smsTo, text: this.smsMessage });
  }
  scheduleSms() {
    console.log('SCHEDULE SMS ->', { at: this.smsScheduleAt, payload: this.smsMessage });
  }

  // ---------------- Email form
  emailFromName = 'Patati';
  emailFromEmail = 'no-reply@patati.tn';
  emailTo: string[] = ['client@example.com'];
  emailSubject = 'Promo de la semaine ✨';
  emailTemplate?: string | null = null;
  emailTemplates = [
    { label: '— Choisir un template —', value: null },
    { label: 'Promo simple', value: 'promo_simple' },
    { label: 'Réouverture', value: 'reopening' },
    { label: 'News mensuelle', value: 'newsletter' }
  ];
  emailBody = '<h2>Bonjour 👋</h2><p>Contenu Email (HTML ou texte)…</p>';
  emailSchedule = false;
  emailScheduleAt: Date | null = null;
  emailTestAddress = '';

  previewEmailVisible = false;
  
  openEmailPreview() { this.previewEmailVisible = true; }

  sendEmailTest() {
    console.log('SEND EMAIL TEST ->', this.emailTestAddress, this.emailSubject);
  }
  sendEmailNow() {
    console.log('SEND EMAIL NOW ->', {
      from: { name: this.emailFromName, email: this.emailFromEmail },
      to: this.emailTo, subject: this.emailSubject, html: this.emailBody
    });
  }
  scheduleEmail() {
    console.log('SCHEDULE EMAIL ->', { at: this.emailScheduleAt, subject: this.emailSubject });
  }

  // ---------------- History (static)
  history: HistoryRow[] = [
    { id: '1', type: 'SMS', title: 'Relance RDV 24h', sentAt: '2025-08-11T10:15:00', status: 'Sent', stats: { sent: 120, delivered: 118 } },
    { id: '2', type: 'Email', title: 'Newsletter Août', sentAt: '2025-08-10T16:30:00', status: 'Sent', stats: { sent: 980, delivered: 965, opened: 642, clicked: 221 } },
    { id: '3', type: 'SMS', title: 'Promo Lash Lift', sentAt: '2025-08-09T12:00:00', status: 'Failed' },
    { id: '4', type: 'Email', title: 'Réouverture Dim.', sentAt: '2025-08-18T09:00:00', status: 'Scheduled' }
  ];

  severity(status: HistoryRow['status']): 'success' | 'info' | 'warning' | 'danger' | 'secondary' {
    switch (status) {
      case 'Sent': return 'success';
      case 'Scheduled': return 'info';
      case 'Draft': return 'secondary';
      case 'Failed': return 'danger';
    }
  }
}
