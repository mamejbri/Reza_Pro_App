// src/app/service/auth/auth-reset.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthResetService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  /**
   * Envoie un e-mail de réinitialisation de mot de passe.
   * POST /auth/forgot-password
   */
  requestPasswordReset(email: string): Observable<void> {
    const payload: ForgotPasswordRequest = { email };
    return this.http.post<void>(`${this.baseUrl}/forgot-password`, payload);
  }

  /**
   * Réinitialise le mot de passe en utilisant le token.
   * POST /auth/reset-password
   */
  resetPassword(token: string, newPassword: string): Observable<void> {
    const payload: ResetPasswordRequest = { token, newPassword };
    return this.http.post<void>(`${this.baseUrl}/reset-password`, payload);
  }
}
