import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  standalone: true,
  selector: 'app-customer-orders',
  imports: [CommonModule, RouterModule, AppCurrencyPipe],
  templateUrl: './customer-orders.component.html',
  styleUrls: ['./customer-orders.component.css']
})
export class CustomerOrdersComponent implements OnInit {
  orders: any[] = [];
  loading = false;
  error = '';

  constructor(private service: CustomerService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.service.getOrders().subscribe({
      next: (res: any) => {
        this.orders = Array.isArray(res) ? res : [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to load purchases';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getTotalAmount() {
    return this.orders.reduce((sum, o) => sum + (Number(o.qty) || 0) * (Number(o.price) || 0), 0);
  }
}
