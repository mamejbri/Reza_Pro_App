import { Component } from '@angular/core';

@Component({
  selector: 'app-sms-email',
  imports: [],
  templateUrl: './sms-email.component.html',
  styleUrl: './sms-email.component.scss'
})
export class SmsEmailComponent {
 ngOnInit(): void {
    //this.loadCategories();
      console.log('token in LS:', localStorage.getItem('token'));

  }
}
