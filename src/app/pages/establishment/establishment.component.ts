import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { AccordionModule } from 'primeng/accordion';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, ButtonModule, AccordionModule],
  templateUrl: './establishment.component.html',
  styleUrl: './establishment.component.scss'
})
export class EstablishmentComponent {
  tabs = [
    { key: 'fiche', label: 'Fiche d’établissement' },
    { key: 'gestion', label: 'Gestion d’horaire' },
    { key: 'collaborateur', label: 'Collaborateur' },
    { key: 'ressources', label: 'Ressources' }
  ];

  selectedTab = 'fiche';
  isMobile = false;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.checkIfMobile();
      window.addEventListener('resize', this.checkIfMobile.bind(this));
    }
  }


  @HostListener('window:resize')
  checkIfMobile() {
    this.isMobile = window.innerWidth <= 768;
  }

  selectTab(tabKey: string) {
    this.selectedTab = tabKey;
  }
}
