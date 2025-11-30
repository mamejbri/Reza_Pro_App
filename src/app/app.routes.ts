// src/app/app.routes.ts (ou où tu définis routes)
import { Routes } from '@angular/router';
import { authGuard } from './service/auth/auth.guard';
import { analyticsGuard } from './service/auth/analytics.guard';

import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { ForgotPasswordComponent } from './pages/login/forget-password/forget-password.component';
import { ResetPasswordComponent } from './pages/login/reset-password/reset-password.component';

import { PaymentsReturnComponent } from './pages/payments-return/payments-return.component';
import { PaymentsCancelComponent } from './pages/payments-cancel/payments-cancel.component';

import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ConfigAgendaComponent } from './pages/config-agenda/config-agenda.component';
import { EstablishmentComponent } from './pages/establishment/establishment.component';
import { SmsEmailComponent } from './pages/sms-email/sms-email.component';
import { AnalyticsComponent } from './pages/analytics/analytics.component';
import { ClientsComponent } from './pages/clients/clients.component';
import { InvoicesComponent } from './pages/invoices/invoices.component';
import { AddRezaComponent } from './pages/agenda/add-reza/add-reza.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { AvisComponent } from './avis/avis.component';
import { RenewSubscriptionComponent } from './renew-subscription/renew-subscription.component';

export const routes: Routes = [
  // 🔓 PUBLIC / AUTH PART (no sidebar)
  {
    path: '',
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'signup', component: SignupComponent },
      { path: 'forgot-password', component: ForgotPasswordComponent },
      { path: 'reset-password', component: ResetPasswordComponent },
      { path: 'renew', component: RenewSubscriptionComponent },

      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'agenda', loadComponent: () => import('./pages/agenda/agenda.component').then(m => m.AgendaComponent) },
      { path: 'config-agenda', component: ConfigAgendaComponent },
      { path: 'establishment', component: EstablishmentComponent },
      { path: 'sms-email', component: SmsEmailComponent },
      { path: 'avis', component: AvisComponent },
      { path: 'ajouter', component: AddRezaComponent },
      { path: 'analytics', component: AnalyticsComponent, canActivate: [analyticsGuard] },
      { path: 'clients', component: ClientsComponent },
      { path: 'invoices', component: InvoicesComponent },
      { path: 'checkout', component: CheckoutComponent },
    ]
  },

  // fallback
  { path: '**', redirectTo: 'login' }
];
