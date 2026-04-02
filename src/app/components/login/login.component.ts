import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { finalize, timeout } from 'rxjs/operators';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  form = { email: '', password: '' };
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    if (this.auth.getToken()) {
      this.router.navigate(['/dashboard']);
    }
  }

  login() {
    this.error = '';

    if (!this.form.email || !this.form.password) {
      this.error = 'Email and password are required';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
      this.error = 'Please enter a valid email';
      return;
    }

    this.loading = true;
    this.auth.login(this.form).pipe(
      timeout(8000),
      finalize(() => {
        this.loading = false;
      })
    ).subscribe({
      next: (res: any) => {
        this.auth.saveToken(res.token);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        if (err?.name === 'TimeoutError') {
          this.error = 'Server is not responding. Please try again.';
          return;
        }
        this.error = err?.error?.msg || 'Login failed';
      }
    });
  }
}
