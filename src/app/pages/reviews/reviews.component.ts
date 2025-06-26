import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ModeratedReviewsComponent } from './moderated-reviews/moderated-reviews.component';
import { ModerationRulesComponent } from './moderation-rules/moderation-rules.component';
import { RejectedReviewsComponent } from './rejected-reviews/rejected-reviews.component';
import { ReviewsToModerateComponent } from './reviews-to-moderate/reviews-to-moderate.component';

@Component({
  selector: 'app-reviews',
  imports: [CommonModule, ButtonModule, ModeratedReviewsComponent, ModerationRulesComponent, RejectedReviewsComponent, ReviewsToModerateComponent],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.scss'
})
export class ReviewsComponent {
  tabs = [
    { key: 'reviewsToModerate', label: 'Avis à modèrer' },
    { key: 'moderatedReviews', label: 'Avis modérés' },
    { key: 'rejectedReviews', label: 'Avis Refusés' },
    { key: 'moderationRules', label: 'Règles de modération' }
  ];

  selectedTab = 'reviewsToModerate';

  constructor() { }

  selectTab(tabKey: string) {
    this.selectedTab = tabKey;
  }
}
