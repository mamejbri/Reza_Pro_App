import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../service/auth/auth.service';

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
  imports: [CommonModule, FormsModule, RouterModule, InputTextModule, ButtonModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email = 'admin@example.com';
  password = 'admin';

  reason: string | null = null;
  returnUrl: string | null = null;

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

  onLogin() {
    const loginRequest = { email: this.email, password: this.password };

    this.http.post<AuthResp>('http://localhost:8080/api/reza/auth/login', loginRequest)
      .subscribe({
        next: (response) => {
          // Save token
          this.auth.setToken(response.token);
          localStorage.setItem('token', response.token); // backward-compat if some code reads 'token'
          // Save abonnement info (expired flag, end date, status)
          this.auth.setAbonnementInfo({
            abonnementExpired: !!response.abonnementExpired,
            abonnementEndDate: response.abonnementEndDate ?? null,
            abonnementStatus: response.abonnementStatus ?? null,
            planCode: response.planCode,
            planName: response.planName
          });

          // Check role then abonnement status
          if (!this.auth.isPro()) {
            this.reason = 'forbidden';
            return;
          }
          if (this.auth.isAbonnementExpired()) {
            this.reason = 'expired';
            return;
          }

          // Navigate where intended
          this.router.navigate([this.returnUrl || '/dashboard']);
        },
        error: (err) => {
          console.error('Login failed', err);
          alert('Invalid credentials or server error');
        }
      });
  }
}
