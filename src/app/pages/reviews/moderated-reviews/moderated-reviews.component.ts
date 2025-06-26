import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Textarea } from 'primeng/textarea';

@Component({
    selector: 'app-moderated-reviews',
    templateUrl: './moderated-reviews.component.html',
    imports: [CommonModule, FormsModule, ButtonModule, Dialog, Textarea],
    styleUrls: ['./moderated-reviews.component.scss']
})
export class ModeratedReviewsComponent {
    reviews: any[] = [
        { user: 'Client', key: 'client 1', rating: '4', date: '27/06/2025', comment: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes' },
        { user: 'Client', key: 'client 2', rating: '4', date: '27/06/2025', comment: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes' },
        { user: 'Client', key: 'client 3', rating: '4', date: '27/06/2025', comment: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes' },
        { user: 'Client', key: 'client 4', rating: '4', date: '27/06/2025', comment: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes' },
        { user: 'Client', key: 'client 5', rating: '4', date: '27/06/2025', comment: 'Excellent accueil, comme toujours et presta au top. Le salon est joli et les filles toujours accueillantes' },
    ];

    repondreDialogVisible: boolean = false;

    get averageRating(): number {
        if (!this.reviews.length) return 0;
        const sum = this.reviews.reduce((acc, r) => acc + Number(r.rating), 0);
        return sum / this.reviews.length;
    }
}
