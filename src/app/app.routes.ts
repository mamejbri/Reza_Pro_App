import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AgendaComponent } from './pages/agenda/agenda.component';
import { ConfigAgendaComponent } from './pages/config-agenda/config-agenda.component';
import { EstablishmentComponent } from './pages/establishment/establishment.component';
import { SmsEmailComponent } from './pages/sms-email/sms-email.component';
import { AnalyticsComponent } from './pages/analytics/analytics.component';
import { ClientsComponent } from './pages/clients/clients.component';
import { ReviewsComponent } from './pages/reviews/reviews.component';
import { InvoicesComponent } from './pages/invoices/invoices.component';
import { authGuard } from './service/auth/auth.guard';
import { analyticsGuard } from './service/auth/analytics.guard';
import { AvisComponent } from './avis/avis.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'agenda', loadComponent: () => import('./pages/agenda/agenda.component').then(m => m.AgendaComponent) },
      { path: 'config-agenda', component: ConfigAgendaComponent },
      { path: 'establishment', component: EstablishmentComponent },
      { path: 'sms-email', component: SmsEmailComponent },
      { path: 'avis', component: AvisComponent },

      // ✅ guarded separately
      { path: 'analytics', component: AnalyticsComponent, canActivate: [analyticsGuard] },

      { path: 'clients', component: ClientsComponent },
      { path: 'reviews', component: ReviewsComponent },
      { path: 'invoices', component: InvoicesComponent }
    ]
  }
];
