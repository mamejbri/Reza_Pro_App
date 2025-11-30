import { Component } from '@angular/core';
import { CreateIntentRequest } from '../../model/payments';
import { PaymentsService } from '../../service/payments.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-checkout',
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
  providers: [PaymentsService],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent {
  loading = false;
  error: string | null = null;

  // Demo values; bind these from your reservation details UI
  reservationId = 123;
  amountMinor = 10000; // 100.00 MAD
  currency = 'MAD';

  constructor(private payments: PaymentsService) {}

  payNow() {
    this.loading = true;
    this.error = null;

    const payload: CreateIntentRequest = {
      reservationId: this.reservationId,
      amountMinor: this.amountMinor,
      currency: this.currency,
    };

    const idemKey = `r${this.reservationId}-${Date.now()}`; // example

    this.payments.createIntent(payload, idemKey).subscribe({
      next: (res) => {
        // Redirect to Payzone hosted checkout
        window.location.href = res.checkoutUrl;
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'Failed to create payment intent';
        this.loading = false;
      },
    });
  }
}
