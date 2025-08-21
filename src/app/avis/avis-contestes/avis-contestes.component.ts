// avis-contestes.component.ts
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ModeratedReviewsComponent } from '../../pages/reviews/moderated-reviews/moderated-reviews.component';
import { ModerationRulesComponent } from '../../pages/reviews/moderation-rules/moderation-rules.component';
import { RejectedReviewsComponent } from '../../pages/reviews/rejected-reviews/rejected-reviews.component';
import { ReviewsToModerateComponent } from '../../pages/reviews/reviews-to-moderate/reviews-to-moderate.component';

@Component({
  selector: 'app-avis-contestes',
    imports: [CommonModule, ButtonModule],

  templateUrl: './avis-contestes.component.html',
  styleUrls: ['./avis-contestes.component.scss'],
  standalone: true
})
export class AvisContestesComponent {
  avisContestes = [
    { note: 1, date: '27/06/2025', commentaire: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes.' }
  ];
}
