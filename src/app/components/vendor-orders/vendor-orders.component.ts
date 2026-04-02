import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../services/product';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  standalone: true,
  selector: 'app-vendor-orders',
  imports: [CommonModule, RouterModule, AppCurrencyPipe],
  templateUrl: './vendor-orders.component.html',
  styleUrls: ['./vendor-orders.component.css']
})
export class VendorOrdersComponent implements OnInit {
  orders: any[] = [];
  loading = false;
  error = '';

  constructor(private service: ProductService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.service.getVendorOrders().subscribe({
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
