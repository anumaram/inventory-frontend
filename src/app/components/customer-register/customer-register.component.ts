import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer';

@Component({
  standalone: true,
  selector: 'app-customer-register',
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './customer-register.component.html',
  styleUrls: ['./customer-register.component.css']
})
export class CustomerRegisterComponent {
  form = { name: '', email: '', password: '' };
  error = '';
  loading = false;

  constructor(private auth: CustomerService, private router: Router) {}

  register() {
    this.error = '';

    if (!this.form.name || !this.form.email || !this.form.password) {
      this.error = 'All fields are required';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
      this.error = 'Please enter a valid email';
      return;
    }

    if (this.form.password.length < 6) {
      this.error = 'Password must be at least 6 characters';
      return;
    }

    this.loading = true;
    this.auth.register(this.form).subscribe({
      next: () => {
        this.router.navigate(['/customer/login']);
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Registration failed';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
