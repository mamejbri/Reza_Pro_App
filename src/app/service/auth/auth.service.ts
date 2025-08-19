import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  /** we’ll look for a token under any of these keys */
  private readonly tokenKeys = ['access_token', 'token', 'jwt'];

  setToken(token: string) {
    localStorage.setItem('access_token', token);
  }

  getToken(): string | null {
    for (const k of this.tokenKeys) {
      const t = localStorage.getItem(k);
      if (t) return t;
    }
    return null;
  }

  clear() {
    this.tokenKeys.forEach(k => localStorage.removeItem(k));
  }

  /** true if a token exists and is not expired (standard `exp` claim) */
  isLoggedIn(): boolean {
    const t = this.getToken();
    if (!t) return false;

    try {
      const payload = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload?.exp) {
        const expiresMs = payload.exp * 1000;
        return Date.now() < expiresMs;
      }
      // if no exp in token, consider it valid (adjust if you prefer)
      return true;
    } catch {
      return false;
    }
  }
}
