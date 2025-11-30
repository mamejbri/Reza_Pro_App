import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';

import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DialogModule } from 'primeng/dialog';

import {
  SubscriptionsService,
  RegistrationEtablissementRequest,
  BillingCycle,
  SubscriptionPlanCode,
  BusinessType, StatutJuridique, Lieu, CheckoutResponse
} from '../../service/subscriptions.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, HttpClientModule,
    InputTextModule, ButtonModule, RadioButtonModule, DialogModule
  ],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent {
  submitted = false;
  currentStep = 1;
  loading = false;

  // step data
  type: BusinessType | '' = '';
  statut: StatutJuridique | '' = '';
  location: Lieu | '' = '';
  type_paiement: BillingCycle | '' = '';

  nom = '';
  prenomResponsable = '';
  nomResponsable = '';
  phone = '';
  email = '';
  password = '';
  ice = '';
  address = '-';

  selectedPlan: SubscriptionPlanCode | '' = '';

  constructor(private router: Router, private subs: SubscriptionsService) {}

  back() { this.router.navigate(['/login']); }

  goNext() {
    if (this.currentStep === 1) {
      if (!this.nom.trim() || !this.email.trim() || !this.password.trim()) {
        alert('Veuillez compléter le nom, l’e-mail et le mot de passe.'); return;
      }
    }
    if (this.currentStep === 2) {
      if (!this.prenomResponsable.trim() || !this.nomResponsable.trim() || !this.phone.trim() ||
          !this.type || !this.statut || !this.location || !this.ice.trim()) {
        alert('Veuillez compléter toutes les informations de l’étape 2.'); return;
      }
      if (!/^\d{15}$/.test(this.ice)) { alert('L’ICE doit contenir exactement 15 chiffres.'); return; }
      if (!/^\+212[5-7]\d{8}$/.test(this.phone)) {
        alert('Le téléphone doit commencer par +2125, +2126 ou +2127.'); return;
      }
    }
    if (this.currentStep === 3) {
      if (!this.selectedPlan) { alert('Veuillez choisir une offre.'); return; }
      if (!this.type_paiement) this.type_paiement = 'MENSUEL';
    }
    this.currentStep = Math.min(this.currentStep + 1, 4);
  }

  goPrev() { this.currentStep = Math.max(this.currentStep - 1, 1); }
  choosePlan(plan: SubscriptionPlanCode) {
    this.selectedPlan = plan;
    if (!this.type_paiement) this.type_paiement = 'MENSUEL';
  }

  /** Browser-side POST to paywall */
  private postToPayzone(redirectUrl: string, fields: Record<string,string>) {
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

  submit() {
    if (!this.selectedPlan || !this.type_paiement) {
      alert('Veuillez choisir une offre et un mode de facturation.'); return;
    }
    if (!this.type) { alert("Veuillez sélectionner le type d’établissement."); this.currentStep = 2; return; }

    const payload: RegistrationEtablissementRequest = {
      nom: this.nom,
      nomResponsable: this.nomResponsable,
      prenomResponsable: this.prenomResponsable,
      email: this.email,
      password: this.password,
      phoneNumber: this.phone,
      ice: this.ice,
      address: this.address || '-',
      role: 'ROLE_PRO',
      businessType: this.type,
      selectedPlan: this.selectedPlan,
      billingCycle: this.type_paiement,
      statutJuridique: this.statut as StatutJuridique,
      lieu: this.location as Lieu,
    };

    this.loading = true;
    this.subs.startCheckout(payload).subscribe({
      next: (res: CheckoutResponse) => {
        this.submitted = true;

        if (res.intentId) sessionStorage.setItem('checkout_intent', String(res.intentId));

        // IMPORTANT: form POST avec payload + signature
        if (!res?.checkoutUrl || !res?.fields) {
          console.error('Invalid checkout response', res);
          alert('Réponse de paiement invalide.');
          this.loading = false;
          this.submitted = false;
          return;
        }
        this.postToPayzone(res.checkoutUrl, res.fields);
      },
      error: (err) => {
        console.error('Checkout creation failed', err);
        alert('Impossible de créer la session de paiement.');
        this.loading = false;
        this.submitted = false;
      }
    });
  }

  // helpers for price display (unchanged)
  getMonthlyPrice(plan: SubscriptionPlanCode | '') { return plan === 'ESSENTIEL' ? 349 : plan === 'PRO' ? 549 : 0; }
  getYearlyMonthlyPrice(plan: SubscriptionPlanCode | '') { return plan === 'ESSENTIEL' ? 295 : plan === 'PRO' ? 465 : 0; }
  getTotalPriceMAD(plan: SubscriptionPlanCode | '', billing: BillingCycle | '') {
    if (!plan || !billing) return 0;
    return billing === 'MENSUEL' ? this.getMonthlyPrice(plan) : this.getYearlyMonthlyPrice(plan) * 12;
  }
}
