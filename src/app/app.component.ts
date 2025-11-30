// src/app/app.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

// ⚠️ adapte ces imports aux bons chemins chez toi

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet,
    HeaderComponent,
    SidebarComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {

  constructor(private router: Router) {}

  /**
   * Retourne true si on est sur une page d'authentification
   * => layout "plein écran" (sans header / sidebar)
   */
  isLoginOrSignup(): boolean {
    // on retire les query params (ex: /reset-password?token=abc)
    const current = this.router.url.split('?')[0];

    const authRoutes = [
      '/login',
      '/signup',
      '/forgot-password',
      '/reset-password',
      '/renew'
    ];

    return authRoutes.includes(current);
  }
}
