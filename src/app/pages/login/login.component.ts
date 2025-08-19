import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    InputTextModule,
    ButtonModule,
    HttpClientModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email = 'admin@example.com';
  password = 'admin';
  constructor(private http: HttpClient, private router: Router) {}

onLogin() {
    const loginRequest = { email: this.email, password: this.password };

    this.http.post<{ token: string }>('http://localhost:8080/api/reza/auth/login', loginRequest)
      .subscribe({
        next: (response) => {
      localStorage.setItem('token', response.token);   // <- must run
      console.log(response.token)
      this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          console.error('Login failed', err);
          alert('Invalid credentials or server error');
        }
      });
  }
}