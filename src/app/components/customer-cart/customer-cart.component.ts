import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer';
import { ToastService } from '../../services/toast';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  standalone: true,
  selector: 'app-customer-cart',
  imports: [CommonModule, RouterModule, FormsModule, AppCurrencyPipe],
  templateUrl: './customer-cart.component.html',
  styleUrls: ['./customer-cart.component.css']
})
export class CustomerCartComponent implements OnInit {
  items: any[] = [];
  loading = false;
  error = '';
  wishlistCount = 0;
  cartCount = 0;
  wishlistIds = new Set<string>();
  cartMap = new Map<string, string>();
  modalOpen = false;
  bulkModalOpen = false;
  modalQty = 1;
  modalItem: any = null;
  bulkItems: Array<{
    productId: string;
    name: string;
    price: number;
    qty: number;
    availableQty: number;
  }> = [];

  constructor(
    private service: CustomerService,
    private cdr: ChangeDetectorRef,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.loading = true;
    this.service.getCart().subscribe({
      next: (res: any) => {
        this.items = Array.isArray(res) ? res : [];
        this.cartCount = this.items.length;
        this.cartMap = new Map(this.items.map((i: any) => [i.productId, i._id]));
        this.loading = false;
        this.cdr.detectChanges();
        this.loadWishlistCount();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to load cart';
        this.loading = false;
        this.cartMap = new Map();
        this.cdr.detectChanges();
      }
    });
  }

  loadWishlistCount() {
    this.service.getWishlist().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : [];
        this.wishlistCount = list.length;
        this.wishlistIds = new Set(list.map((i: any) => i.productId));
        this.cdr.detectChanges();
      },
      error: () => {
        this.wishlistCount = 0;
        this.wishlistIds = new Set();
      }
    });
  }

  isInWishlist(item: any) {
    return this.wishlistIds.has(item.productId);
  }

  updateQty(item: any, qty: number) {
    const safeQty = Math.max(Number(qty || 1), 1);
    this.service.updateCartItem(item._id, safeQty).subscribe({
      next: () => {
        this.toast.success('Cart updated');
        this.loadCart();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to update quantity';
        this.toast.error(this.error);
      }
    });
  }

  remove(item: any) {
    this.service.removeCartItem(item._id).subscribe({
      next: () => {
        this.toast.success('Removed from cart');
        this.loadCart();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to remove item';
        this.toast.error(this.error);
      }
    });
  }

  toggleCart(item: any) {
    const id = this.cartMap.get(item.productId);
    if (!id) {
      this.toast.error('Unable to remove from cart');
      return;
    }
    this.service.removeCartItem(id).subscribe({
      next: () => {
        this.toast.success('Removed from cart');
        this.loadCart();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to remove from cart';
        this.toast.error(this.error);
      }
    });
  }

  openBuy(item: any) {
    if (item?.quantity <= 0) {
      this.toast.error('Out of stock');
      return;
    }
    this.modalItem = item;
    this.modalQty = item.qty || 1;
    this.modalOpen = true;
  }

  closeBuy() {
    this.modalOpen = false;
    this.modalItem = null;
  }

  confirmBuy() {
    const qty = Number(this.modalQty || 0);
    if (!this.modalItem || qty <= 0) {
      this.error = 'Enter a valid quantity';
      return;
    }

    this.service.checkoutCart([{ productId: this.modalItem.productId, qty }]).subscribe({
      next: () => {
        this.closeBuy();
        this.loadCart();
        this.toast.success('Purchase successful');
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Purchase failed';
        this.toast.error(this.error);
      }
    });
  }

  openBulkBuy() {
    this.bulkItems = this.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      qty: item.qty || 1,
      availableQty: item.quantity || 0
    }));
    this.bulkModalOpen = true;
  }

  closeBulkBuy() {
    this.bulkModalOpen = false;
    this.bulkItems = [];
  }

  confirmBulkBuy() {
    const items = this.bulkItems
      .map((item) => ({
        productId: item.productId,
        qty: Math.max(Number(item.qty || 0), 1)
      }));

    this.service.checkoutCart(items).subscribe({
      next: () => {
        this.closeBulkBuy();
        this.loadCart();
        this.toast.success('Purchase successful');
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Purchase failed';
        this.toast.error(this.error);
      }
    });
  }

  getBulkTotal() {
    return this.bulkItems.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    );
  }

  hasOutOfStockInBulk() {
    return this.bulkItems.some((item) => (Number(item.availableQty) || 0) <= 0);
  }

  getTotalAmount() {
    return this.items.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    );
  }
}
