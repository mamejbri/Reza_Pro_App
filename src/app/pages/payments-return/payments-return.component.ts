import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TableModule } from 'primeng/table';
import { SubscriptionsService } from '../../service/subscriptions.service';

type IntentState = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'CANCELED';

@Component({
  selector: 'app-payments-return',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    ButtonModule,
    InputTextModule,
    RadioButtonModule,
    CheckboxModule,
    IconFieldModule,
    InputIconModule,
    TableModule,
    PaginatorModule
  ],
  templateUrl: './payments-return.component.html',
})
export class PaymentsReturnComponent implements OnInit {
  intentId?: number;
  status?: IntentState;
  error?: string;

  finalizing = true;
  processorStatus?: string;
  chargeId?: string;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private subs: SubscriptionsService
  ) {}

  private parseBool(v: string | null): boolean | undefined {
    if (v == null) return undefined;
    const s = v.toLowerCase();
    if (['1', 'true', 'yes', 'y'].includes(s)) return true;
    if (['0', 'false', 'no', 'n'].includes(s)) return false;
    return undefined;
  }

  ngOnInit() {
  const qp = this.route.snapshot.queryParamMap;
  const intentId = Number(qp.get('intentId') || sessionStorage.getItem('checkout_intent'));
  if (!intentId) { this.router.navigate(['/login']); return; }

  // Payzone sandbox commonly sends things like:
  // success, processorStatus, status, transactionId, chargeId, LGID, etc.
  const successParam = qp.get('success'); // "true"/"false" (optional)
  const processorStatus = (qp.get('processorStatus') || qp.get('status') || '').toUpperCase();
  const transactionId = qp.get('transactionId') || qp.get('chargeId') || qp.get('LGID') || undefined;
  // Map to our PaymentStatus (keep this in component file)
  const map = (ps: string, s?: string | null): 'SUCCEEDED'|'FAILED'|'CANCELED'|'PENDING' => {
    // prefer processor/status if present, fall back to success flag
    switch (ps) {
      case 'CHARGED':
      case 'AUTHORIZED':
      case 'APPROVED':
      case 'SUCCEEDED':
      case 'SUCCESS':
      case 'PAID':
        return 'SUCCEEDED';
      case 'CANCELLED':
      case 'CANCELED':
        return 'CANCELED';
      case 'DECLINED':
      case 'ERROR':
      case 'FAILED':
        return 'FAILED';
      default:
        if (s === 'true') return 'SUCCEEDED';
        if (s === 'false') return 'FAILED';
        return 'PENDING';
      }
  };

  const result = map(processorStatus, successParam);

  // Send finalize to backend (so it can update the intent + abonnement)
  this.subs.finalizeReturn({
    intentId,
    result,
    providerTxnId: transactionId,
    raw: window.location.href
  }).subscribe({
    next: () => {
      // then fetch status to show user
      this.subs.getIntentStatus(intentId).subscribe({
        next: (s) => this.router.navigate(['/login'], { queryParams: { paid: s.status }}),
        error: () => this.router.navigate(['/login'], { queryParams: { paid: 'PENDING' }})
      });
    },
    error: () => {
      // even if finalize fails, try to read status (webhook may arrive later)
      this.subs.getIntentStatus(intentId).subscribe({
        next: (s) => this.router.navigate(['/login'], { queryParams: { paid: s.status }}),
        error: () => this.router.navigate(['/login'], { queryParams: { paid: 'PENDING' }})
      });
    }
  });
}


  gotoLogin() {
    // Pass the final status for optional toast on login page
    this.router.navigate(['/login'], { queryParams: { paid: this.status ?? 'PENDING' } });
  }

  gotoHome() {
    this.router.navigate(['/']);
  }
}
