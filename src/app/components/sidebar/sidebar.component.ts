import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';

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

  sidebarItems: SidebarItem[] = [
    { label: 'Dashboard', icon: 'pi-th-large', route: 'dashboard' },
    { label: 'Paramètres agenda', icon: 'pi-sliders-h', route: 'config-agenda' },    
    { label: 'Agenda', icon: 'pi-calendar', route: 'agenda' },
    { label: 'Paramètre établissement', icon: 'pi-shop', route: 'establishment' },
    { label: 'SMS & EMAIL', icon: 'pi-comment', route: 'sms-email' },
    { label: 'Analytics', icon: 'pi-chart-bar', route: 'analytics' },
    { label: 'Clients', icon: 'pi-user', route: 'clients' },
    { label: 'Avis', icon: 'pi-comments', route: 'reviews' },
  ];

  navigate(route: string) {
    this.selected = route;
    this.router.navigate([route]);
    this.closeDrawer.emit();
  }
  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  constructor(private router: Router) { }
}
