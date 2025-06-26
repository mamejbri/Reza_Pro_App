import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-reviews-to-moderate',
    templateUrl: './reviews-to-moderate.component.html',
    imports: [CommonModule, FormsModule, ButtonModule],
    styleUrls: ['./reviews-to-moderate.component.scss']
})
export class ReviewsToModerateComponent {
    reviews: any[] = [
        { user: 'Client', key: 'client 1', rating: '4', date: '27/06/2025', comment: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes' },
    ];
}
