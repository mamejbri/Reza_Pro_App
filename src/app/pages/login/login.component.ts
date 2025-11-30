import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../service/auth/auth.service';
import { ForgotPasswordComponent } from './forget-password/forget-password.component';

type AuthResp = {
  token: string;
  abonnementExpired?: boolean;
  abonnementEndDate?: string;
  abonnementStatus?: string;
  planCode: string;
  planName: string;
  BusinessType: string;
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    InputTextModule,
    ButtonModule,
    HttpClientModule,
    ForgotPasswordComponent 
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email = 'admin@example.com';
  password = 'admin';

  reason: string | null = null;
  returnUrl: string | null = null;
  errorMessage: string | null = null;

  // affiche soit le login, soit "mot de passe oublié"
  showForgotPassword = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(p => {
      this.reason = p.get('reason');
      this.returnUrl = p.get('returnUrl');
    });
  }
goToRenew(): void {
    this.router.navigate(['/renew']);
  }
  // ------- LOGIN --------
  onLogin() {
    this.errorMessage = null;

    const loginRequest = { email: this.email, password: this.password };

    this.http.post<AuthResp>('http://localhost:8080/api/reza/auth/login', loginRequest)
      .subscribe({
        next: (response) => {
          this.errorMessage = null;
          this.auth.setToken(response.token);
          localStorage.setItem('token', response.token);
          console.log(response.token);

          this.auth.setAbonnementInfo({
            abonnementExpired: !!response.abonnementExpired,
            abonnementEndDate: response.abonnementEndDate ?? null,
            abonnementStatus: response.abonnementStatus ?? null,
            planCode: response.planCode,
            planName: response.planName
          });

          if (!this.auth.isPro()) {
            this.reason = 'forbidden';
            return;
          }
          if (this.auth.isAbonnementExpired()) {
            this.reason = 'expired';
            return;
          }
          this.router.navigate([this.returnUrl || '/dashboard']);
        },
        error: (err) => {
          console.error('Login failed', err);
          const msg = err?.error?.message || (err.status === 401
            ? 'Email ou mot de passe incorrect.'
            : 'Erreur serveur. Réessayez plus tard.');
          this.errorMessage = msg;
        }
      });
  }

  // ------- SWITCH VERS FORGOT PASSWORD --------
  openForgotPassword(): void {
    this.showForgotPassword = true;
  }

  // appelé par (backToLogin) dans ForgotPasswordComponent
  handleForgotBack(): void {
    this.showForgotPassword = false;
  }
}
