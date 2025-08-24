import { Component, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { SidebarComponent } from "../sidebar/sidebar.component";

@Component({
  selector: 'app-header',
  imports: [CommonModule, ButtonModule, SidebarComponent, DrawerModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  visibleDrawer = false;
  isMobile = false;
  currentDateTime = new Date();

  constructor(@Inject(PLATFORM_ID) private platformId: Object, private router: Router) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.checkIfMobile();
      window.addEventListener('resize', this.checkIfMobile.bind(this));
    }
    setInterval(() => (this.currentDateTime = new Date()), 1000);
  }

  @HostListener('window:resize')
  checkIfMobile() {
    this.isMobile = window.innerWidth <= 1024;
  }

  toggleDrawer() {
    this.visibleDrawer = !this.visibleDrawer;
  }

  get hideTimeWrapper(): boolean {
    return this.router.url === '/dashboard';
  }
}
