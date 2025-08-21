import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../service/auth/auth.service';

interface SidebarItem {
  label: string;
  icon?: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterModule, ButtonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  selected = 'dashboard';
  @Output() closeDrawer = new EventEmitter<void>();

  sidebarItems: SidebarItem[] = [];

  constructor(private router: Router, private auth: AuthService) {
    // Build base menu
    this.sidebarItems = [
      { label: 'Dashboard', icon: 'pi-th-large', route: 'dashboard' },
      { label: 'Agenda', icon: 'pi-calendar', route: 'agenda' },
      { label: 'Parametre Agenda', icon: 'pi-calendar', route: 'config-agenda' },

      { label: 'Paramètre établissement', icon: 'pi-shop', route: 'establishment' },
      { label: 'SMS & EMAIL', icon: 'pi-comment', route: 'sms-email' },
      { label: 'Clients', icon: 'pi-user', route: 'clients' },
      { label: 'Avis', icon: 'pi-comments', route: 'avis' },
    ];

    // Only add Analytics if user has REZA PRO
    if (this.auth.hasProPlan()) {
      this.sidebarItems.splice(4, 0, { label: 'Analytics', icon: 'pi-chart-bar', route: 'analytics' });
    }
  }

  navigate(route: string) {
    this.selected = route;
    this.router.navigate([route]);
    this.closeDrawer.emit();
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
