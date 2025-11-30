import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthResetService } from '../../../service/auth/auth-reset.service';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    ButtonModule
  ],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  token: string | null = null;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private resetService: AuthResetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');

    if (!this.token) {
      this.errorMessage = 'Lien invalide ou expiré.';
      return;
    }

    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required],
    });
  }

  get password() { return this.form.get('password')!; }
  get confirm() { return this.form.get('confirm')!; }

  async onSubmit() {
    if (this.form.invalid || this.loading || !this.token) return;

    if (this.password.value !== this.confirm.value) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.resetService.resetPassword(this.token, this.password.value)
      .subscribe({
        next: () => {
          this.successMessage = 'Votre mot de passe a été réinitialisé avec succès.';
          setTimeout(() => this.router.navigate(['/login']), 1500);
        },
        error: err => {
          this.errorMessage = err?.error?.message || 'Lien invalide ou expiré.';
        }
      })
  }
}
