import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKeys = ['access_token', 'token', 'jwt'];
  private readonly aboKey = 'abonnement_info';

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
    localStorage.removeItem(this.aboKey);
  }

  isLoggedIn(): boolean {
    const t = this.getToken();
    if (!t) return false;
    try {
      const payload = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload?.exp) return Date.now() < payload.exp * 1000;
      return true;
    } catch {
      return false;
    }
  }

  // ---- ROLE HELPERS ----
  isPro(): boolean {
    return this.hasRole('ROLE_PRO');
  }

  hasRole(role: string): boolean {
    const r = role.toUpperCase();
    return this.getUserRoles().some(x => String(x).toUpperCase() === r);
  }

  getUserRoles(): string[] {
    const t = this.getToken();
    if (!t) return [];
    try {
      const p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      const roles = Array.isArray(p['roles']) ? p['roles'] : [];
      const authorities = Array.isArray(p['authorities']) ? p['authorities'] : [];
      const scope = typeof p['scope'] === 'string' ? p['scope'].split(' ') : [];
      return Array.from(new Set<string>([...roles, ...authorities, ...scope].map(v => String(v))));
    } catch {
      return [];
    }
  }

  // ---- ABONNEMENT + PLAN HELPERS ----
  setAbonnementInfo(resp: {
    abonnementExpired?: boolean;
    abonnementEndDate?: string | null;
    abonnementStatus?: string | null;
    planCode?: string | null;
    planName?: string | null;
  }) {
    const info = {
      abonnementExpired: !!resp.abonnementExpired,
      abonnementEndDate: resp.abonnementEndDate ?? null,
      abonnementStatus: resp.abonnementStatus ?? null,
      planCode: resp.planCode ?? null,
      planName: resp.planName ?? null,
    };
    localStorage.setItem(this.aboKey, JSON.stringify(info));
  }

  getAbonnementInfo(): {
    abonnementExpired: boolean;
    abonnementEndDate?: string | null;
    abonnementStatus?: string | null;
    planCode?: string | null;
    planName?: string | null;
  } {
    const raw = localStorage.getItem(this.aboKey);
    if (!raw) return { abonnementExpired: false };
    try { return JSON.parse(raw); } catch { return { abonnementExpired: false }; }
  }

  isAbonnementExpired(): boolean {
    return !!this.getAbonnementInfo().abonnementExpired;
  }

  hasProPlan(): boolean {
    const info = this.getAbonnementInfo();
    return info.planCode?.toUpperCase() === 'PRO';
  }
}
