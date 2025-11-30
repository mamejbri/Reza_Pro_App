// src/app/pages/login/forget-password/forget-password.component.ts
import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { AuthResetService } from '../../../service/auth/auth-reset.service';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-forget-password',
  standalone: true,
 imports: [CommonModule, FormsModule, RouterModule, InputTextModule, ButtonModule, HttpClientModule,ReactiveFormsModule],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss'],
})
export class ForgotPasswordComponent {
  @Output() backToLogin = new EventEmitter<void>();

  form: FormGroup;
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authReset: AuthResetService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  get email() {
    return this.form.get('email')!;
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';
    this.loading = true;

    const emailValue = (this.email.value || '').trim();

    try {
      await firstValueFrom(this.authReset.requestPasswordReset(emailValue));

      this.successMessage =
        'Si cette adresse e-mail est associée à un compte, un lien de réinitialisation vient de vous être envoyé.';
      this.form.markAsPristine();
      this.form.markAsUntouched();
    } catch (err: any) {
      this.errorMessage =
        err?.error?.message ??
        "Une erreur est survenue lors de l’envoi du lien de réinitialisation. Veuillez réessayer.";
    } finally {
      this.loading = false;
    }
  }

  // 👉 au lieu de router.navigate, on notifie le parent (LoginComponent)
  goBackToLogin(): void {
    this.backToLogin.emit();
  }
}
