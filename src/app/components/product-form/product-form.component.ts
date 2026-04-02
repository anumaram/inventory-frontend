import { Component } from '@angular/core';
import { ProductService } from '../../services/product';
import { Router, RouterModule } from '@angular/router';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { finalize, timeout } from 'rxjs/operators';

@Component({
  standalone: true,
  selector: 'app-product-form',
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css']
})
export class ProductFormComponent {

  form = { name: '', quantity: 0, price: 0 };
  error = '';
  loading = false;

  constructor(private service: ProductService, private router: Router) {}

  save() {
    this.error = '';

    if (!this.form.name) {
      this.error = 'Product name is required';
      return;
    }

    if (this.form.quantity <= 0) {
      this.error = 'Quantity must be greater than 0';
      return;
    }

    if (this.form.price <= 0) {
      this.error = 'Price must be greater than 0';
      return;
    }

    this.loading = true;
    this.service.addProduct(this.form).pipe(
      timeout(8000),
      finalize(() => {
        this.loading = false;
      })
    ).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        if (err?.name === 'TimeoutError') {
          this.error = 'Server is not responding. Please try again.';
          return;
        }
        this.error = err?.error?.msg || 'Failed to save product';
      }
    });
  }
}
