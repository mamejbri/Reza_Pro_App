import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { catchError, of } from 'rxjs';
import { AvisService, AvisListItem } from '../../service/avis.service';

type ViewAvis = { note: number; date: string; commentaire: string; id: number };

@Component({
  selector: 'app-avis-contestes',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './avis-contestes.component.html',
  styleUrls: ['./avis-contestes.component.scss'],
})
export class AvisContestesComponent implements OnInit {
  avisContestes: ViewAvis[] = [];
  private avis = inject(AvisService);

  ngOnInit(): void {
    this.avis.listForEtablissement()
      .pipe(catchError(err => {
        console.warn('[AvisContestes] list error', err);
        return of([] as AvisListItem[]);
      }))
      .subscribe(list => {
        const filtered = (list || []).filter(r => r.contested === true || r.statut === 'CONTESTED');
        this.avisContestes = filtered.map(r => ({
          id: Number(r.id),
          note: Number(r.rating ?? r.note ?? 0),
          date: String(r.createdDate ?? r.date ?? ''),
          commentaire: String(r.contenu ?? r.commentaire ?? ''),
        }));
      });
  }
}
