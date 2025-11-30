import { Component } from '@angular/core';
import { SubscriptionPlanCode, BillingCycle, SubscriptionsService, RenewalCheckoutRequest, CheckoutResponse } from '../service/subscriptions.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';

@Component({
  selector: 'app-renew-subscription',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    RadioButtonModule
  ],
  templateUrl: './renew-subscription.component.html',
  styleUrl: './renew-subscription.component.scss'
})
export class RenewSubscriptionComponent {
  loading = false;

  selectedPlan: SubscriptionPlanCode | '' = '';
  billingCycle: BillingCycle | '' = '';

  // optionnel : message d’erreur
  errorMessage: string | null = null;

  constructor(
    private router: Router,
    private subs: SubscriptionsService
  ) {}

  back() {
    this.router.navigate(['/login']);
  }

  choosePlan(plan: SubscriptionPlanCode) {
    this.selectedPlan = plan;
    if (!this.billingCycle) {
      this.billingCycle = 'MENSUEL';
    }
  }

  /** helper POST (comme dans SignupComponent) */
  private postToPayzone(redirectUrl: string, fields: Record<string, string>) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = redirectUrl;
    form.style.display = 'none';

    Object.entries(fields || {}).forEach(([name, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
    form.remove();
  }

  confirm() {
    this.errorMessage = null;

    if (!this.selectedPlan) {
      this.errorMessage = 'Veuillez choisir une offre.';
      return;
    }
    if (!this.billingCycle) {
      this.errorMessage = 'Veuillez choisir un mode de facturation.';
      return;
    }

    const payload: RenewalCheckoutRequest = {
      selectedPlan: this.selectedPlan as SubscriptionPlanCode,
      billingCycle: this.billingCycle as BillingCycle
    };

    this.loading = true;

    this.subs.startRenewalCheckout(payload).subscribe({
      next: (res: CheckoutResponse) => {
        this.loading = false;

        if (!res?.checkoutUrl || !res?.fields) {
          console.error('Invalid renewal checkout response', res);
          this.errorMessage = 'Réponse de paiement invalide.';
          return;
        }

        // redirection Payzone
        this.postToPayzone(res.checkoutUrl, res.fields);
      },
      error: (err) => {
        console.error('Renewal checkout failed', err);
        this.errorMessage = 'Impossible de créer la session de paiement.';
        this.loading = false;
      }
    });
  }

  // mêmes helpers que dans Signup pour afficher les prix
  getMonthlyPrice(plan: SubscriptionPlanCode | '') {
    return plan === 'ESSENTIEL'
      ? 349
      : plan === 'PRO'
      ? 549
      : 0;
  }

  getYearlyMonthlyPrice(plan: SubscriptionPlanCode | '') {
    return plan === 'ESSENTIEL'
      ? 295
      : plan === 'PRO'
      ? 465
      : 0;
  }

  getTotalPriceMAD(plan: SubscriptionPlanCode | '', billing: BillingCycle | '') {
    if (!plan || !billing) return 0;
    return billing === 'MENSUEL'
      ? this.getMonthlyPrice(plan)
      : this.getYearlyMonthlyPrice(plan) * 12;
  }
}