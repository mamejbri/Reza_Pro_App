import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  standalone: true,
  selector: 'app-payments-cancel',
  imports: [CommonModule, ButtonModule],
  templateUrl: './payments-cancel.component.html'
})
export class PaymentsCancelComponent {
  constructor(private router: Router) {}
  gotoLogin() { this.router.navigate(['/login'], { queryParams: { paid: 'CANCELED' } }); }
}
