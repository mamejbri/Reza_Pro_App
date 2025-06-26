import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-rejected-reviews',
    templateUrl: './rejected-reviews.component.html',
    imports: [CommonModule, FormsModule, ButtonModule],
    styleUrls: ['./rejected-reviews.component.scss']
})
export class RejectedReviewsComponent {
    reviews: any[] = [
        { user: 'Client', key: 'client 1', rating: '1', date: '27/06/2025', comment: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes' },
    ];
}
