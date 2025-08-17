import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DialogModule } from 'primeng/dialog';

type BusinessType = 'RESTAURANT' | 'SPA' | 'ACTIVITY' | '';
type StatutType = 'SOCIETE' | 'AUTO_ENTREPRENEUR' | '';
type ClientLocation = 'ETABLISSEMENT' | 'DOMICILE' | '';
type PlanType = 'ESSENTIEL' | 'PRO' | '';
type BillingType = 'MENSUEL' | 'ANNUEL' | '';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    HttpClientModule,
    InputTextModule,
    ButtonModule,
    RadioButtonModule,
    DialogModule
  ],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent {
  // Flow
  submitted = false;
  currentStep = 1;

  // Dialogs (not used right now, but kept if you need later)
  showEssentielDialog = false;
  showProDialog = false;

  // Form fields
  type: BusinessType = '';
  statut: StatutType = '';
  location: ClientLocation = '';
  type_paiement: BillingType = '';

  nom = '';
  prenomResponsable = '';
  nomResponsable = '';
  phone = '';
  email = '';
  password = '';

  // Offer choice
  selectedPlan: PlanType = '';

  constructor(private router: Router, private http: HttpClient) {}

  back(): void {
    this.router.navigate(['/login']);
  }

  // ---------- Wizard navigation ----------
  goNext(): void {
    if (this.currentStep === 1) {
      if (!this.nom?.trim() || !this.email?.trim() || !this.password?.trim()) {
        alert('Veuillez compléter le nom, l’e-mail et le mot de passe.');
        return;
      }
    }
    if (this.currentStep === 2) {
      if (
        !this.prenomResponsable?.trim() ||
        !this.nomResponsable?.trim() ||
        !this.phone?.trim() ||
        !this.type ||
        !this.statut ||
        !this.location
      ) {
        alert('Veuillez compléter toutes les informations de l’étape 2.');
        return;
      }
    }
    if (this.currentStep === 3) {
      if (!this.selectedPlan) {
        alert('Veuillez choisir une offre (Essentiel ou Pro).');
        return;
      }
    }
    this.currentStep = Math.min(this.currentStep + 1, 4);
  }

  goPrev(): void {
    this.currentStep = Math.max(this.currentStep - 1, 1);
  }

  // ---------- Offer selection (step 3) ----------
  choosePlan(plan: PlanType): void {
    this.selectedPlan = plan;

    // Default billing if not chosen yet
    if (!this.type_paiement) {
      this.type_paiement = 'MENSUEL';
    }

    // If you want to auto-advance to step 4, uncomment:
    // this.currentStep = 4;

    // If you want to persist immediately, call your API here.
    // Example:
    // this.http.post('/api/reza/subscriptions/choice', { plan, billing: this.type_paiement }).subscribe();
  }

  // Accepts optional param if your template calls submit(type)
  submit(businessType?: BusinessType): void {
    const bt = businessType ?? this.type;

    if (!this.selectedPlan || !this.type_paiement) {
      alert('Veuillez choisir une offre et un mode de facturation.');
      return;
    }
    if (!bt) {
      alert("Veuillez sélectionner le type d’établissement.");
      this.currentStep = 2;
      return;
    }

    this.submitted = true;

    const registrationRequest = {
      nom: this.nom,
      nomResponsable: this.nomResponsable,
      prenomResponsable: this.prenomResponsable,
      email: this.email,
      password: this.password,
      phoneNumber: this.phone,
      ice: '001526398000083',     // adapte si nécessaire
      address: '-',               // adapte si nécessaire
      role: 'ROLE_PRO',           // adapte selon ton flux
      businessType: bt,           // RESTAURANT | SPA | ACTIVITY
      selectedPlan: this.selectedPlan,    // ESSENTIEL | PRO (si backend accepte)
      billingCycle: this.type_paiement,   // MENSUEL | ANNUEL (si backend accepte)
      statutJuridique: this.statut,
      lieu: this.location,
    };

    this.http.post('http://localhost:8080/api/reza/auth/register', registrationRequest)
      .subscribe({
        next: () => {
          // succès : le template affiche la confirmation (submitted == true)
        },
        error: (err) => {
          console.error('Registration failed', err);
          alert('Erreur lors de la création du compte');
          this.submitted = false;  // revenir au wizard si besoin
          this.currentStep = 1;
        }
      });
  }
}
