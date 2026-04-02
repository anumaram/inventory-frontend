import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer';
import { ToastService } from '../../services/toast';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  standalone: true,
  selector: 'app-customer-wishlist',
  imports: [CommonModule, RouterModule, FormsModule, AppCurrencyPipe],
  templateUrl: './customer-wishlist.component.html',
  styleUrls: ['./customer-wishlist.component.css']
})
export class CustomerWishlistComponent implements OnInit {
  items: any[] = [];
  loading = false;
  error = '';
  wishlistCount = 0;
  cartCount = 0;
  cartIds = new Set<string>();
  cartMap = new Map<string, string>();
  modalOpen = false;
  modalQty = 1;
  modalItem: any = null;

  constructor(
    private service: CustomerService,
    private cdr: ChangeDetectorRef,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.loadWishlist();
  }

  loadWishlist() {
    this.loading = true;
    this.service.getWishlist().subscribe({
      next: (res: any) => {
        this.items = Array.isArray(res) ? res : [];
        this.wishlistCount = this.items.length;
        this.loading = false;
        this.cdr.detectChanges();
        this.loadCartCount();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to load wishlist';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCartCount() {
    this.service.getCart().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : [];
        this.cartCount = list.length;
        this.cartIds = new Set(list.map((i: any) => i.productId));
        this.cartMap = new Map(list.map((i: any) => [i.productId, i._id]));
        this.cdr.detectChanges();
      },
      error: () => {
        this.cartCount = 0;
        this.cartIds = new Set();
        this.cartMap = new Map();
      }
    });
  }

  isInCart(item: any) {
    return this.cartIds.has(item.productId);
  }

  remove(item: any) {
    this.service.removeWishlistItem(item._id).subscribe({
      next: () => {
        this.toast.success('Removed from wishlist');
        this.loadWishlist();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to remove item';
        this.toast.error(this.error);
      }
    });
  }

  addToCart(item: any) {
    if (this.isInCart(item)) {
      const removeId = this.cartMap.get(item.productId);
      if (!removeId) {
        this.toast.error('Unable to remove from cart');
        return;
      }
      this.service.removeCartItem(removeId).subscribe({
        next: () => {
          this.toast.success('Removed from cart');
          this.loadWishlist();
        },
        error: (err) => {
          this.error = err?.error?.msg || 'Failed to remove from cart';
          this.toast.error(this.error);
        }
      });
      return;
    }

    this.service.addToCart(item.productId).subscribe({
      next: () => {
        this.toast.success('Added to cart');
        this.loadWishlist();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to add to cart';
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
    this.modalQty = 1;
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
        this.loadWishlist();
        this.toast.success('Purchase successful');
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Purchase failed';
        this.toast.error(this.error);
      }
    });
  }
}
