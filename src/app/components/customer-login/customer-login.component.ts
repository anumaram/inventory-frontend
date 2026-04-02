import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer';

@Component({
  standalone: true,
  selector: 'app-customer-login',
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './customer-login.component.html',
  styleUrls: ['./customer-login.component.css']
})
export class CustomerLoginComponent implements OnInit {
  form = { email: '', password: '' };
  error = '';
  loading = false;

  constructor(private auth: CustomerService, private router: Router) {}

  ngOnInit() {
    if (this.auth.getToken()) {
      this.router.navigate(['/customer/dashboard']);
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
    this.auth.login(this.form).subscribe({
      next: (res: any) => {
        this.auth.saveToken(res.token);
        this.router.navigate(['/customer/dashboard']);
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Login failed';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
