import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common'; // ✅ Import DatePipe
import { EtablissementService } from '../../service/etablissement.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    DatePipe // ✅ Add here so the |date pipe works
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
    providers: [EtablissementService],
  
})
export class DashboardComponent {
  currentDateTime: Date = new Date();
  etablissementNom: string = '';
responsablePrenom: string = '';
responsableNom: string = '';
constructor(private etablissementService: EtablissementService) {}

ngOnInit() {
  this.etablissementService.getCurrentEtablissement().subscribe({
    next: (data) => {
      this.etablissementNom = data.nom;
      this.responsablePrenom = data.prenomResponsable;
      this.responsableNom = data.nomResponsable;
    },
    error: (err) => console.error(err)
  });
  // Update every second if you want live clock
  setInterval(() => {
    this.currentDateTime = new Date();
  }, 1000);
}
}
