import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { CustomerService } from '../../services/customer';
import { ToastService } from '../../services/toast';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  standalone: true,
  selector: 'app-customer-dashboard',
  imports: [CommonModule, RouterModule, FormsModule, AppCurrencyPipe],
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.css']
})
export class CustomerDashboardComponent implements OnInit, OnDestroy {
  products: any[] = [];
  loadingProducts = false;
  error = '';
  search = '';
  page = 1;
  pageSize = 5;
  total = 0;
  totalPages = 1;
  wishlistCount = 0;
  cartCount = 0;
  wishlistIds = new Set<string>();
  cartIds = new Set<string>();
  wishlistMap = new Map<string, string>();
  cartMap = new Map<string, string>();
  modalOpen = false;
  modalQty = 1;
  modalProduct: any = null;
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private service: CustomerService,
    private cdr: ChangeDetectorRef,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.search$
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((term) => {
        this.search = term;
        this.page = 1;
        this.loadProducts();
      });
    this.loadProducts();
    this.refreshCounts();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.search$.complete();
  }

  loadProducts() {
    this.loadingProducts = true;
    this.service.getProducts({
      q: this.search,
      page: this.page,
      limit: this.pageSize
    }).subscribe({
      next: (res: any) => {
        if (Array.isArray(res)) {
          this.products = res;
          this.total = res.length;
          this.totalPages = 1;
        } else {
          this.products = Array.isArray(res?.items) ? res.items : [];
          this.total = Number(res?.total || 0);
          this.totalPages = Number(res?.totalPages || 1);
          this.page = Number(res?.page || this.page);
        }
        this.loadingProducts = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to load products';
        this.loadingProducts = false;
        this.cdr.detectChanges();
      }
    });
  }

  refreshCounts() {
    this.service.getWishlist().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : [];
        this.wishlistCount = list.length;
        this.wishlistIds = new Set(list.map((i: any) => i.productId));
        this.wishlistMap = new Map(list.map((i: any) => [i.productId, i._id]));
        this.cdr.detectChanges();
      },
      error: () => {
        this.wishlistCount = 0;
        this.wishlistIds = new Set();
        this.wishlistMap = new Map();
      }
    });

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

  onSearchChange(value: string) {
    this.search$.next(value || '');
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages || page === this.page) {
      return;
    }
    this.page = page;
    this.loadProducts();
  }

  openBuyModal(p: any) {
    if (p?.quantity <= 0) {
      this.toast.error('Out of stock');
      return;
    }
    this.modalProduct = p;
    this.modalQty = 1;
    this.modalOpen = true;
  }

  closeBuyModal() {
    this.modalOpen = false;
    this.modalProduct = null;
  }

  confirmBuy() {
    const qty = Number(this.modalQty || 0);
    this.error = '';

    if (!this.modalProduct || qty <= 0) {
      this.error = 'Enter a valid quantity';
      return;
    }

    if (qty > this.modalProduct.quantity) {
      this.error = 'Quantity exceeds stock';
      return;
    }

    this.service.buy(this.modalProduct._id, qty).subscribe({
      next: () => {
        this.closeBuyModal();
        this.loadProducts();
        this.refreshCounts();
        this.toast.success('Purchase successful');
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Purchase failed';
        this.toast.error(this.error);
      }
    });
  }

  isInWishlist(p: any) {
    return this.wishlistIds.has(p._id);
  }

  isInCart(p: any) {
    return this.cartIds.has(p._id);
  }

  addToWishlist(p: any) {
    if (this.isInWishlist(p)) {
      const id = this.wishlistMap.get(p._id);
      if (!id) {
        this.toast.error('Unable to remove from wishlist');
        return;
      }
      this.service.removeWishlistItem(id).subscribe({
        next: () => {
          this.wishlistIds.delete(p._id);
          this.wishlistMap.delete(p._id);
          this.wishlistCount = Math.max(this.wishlistCount - 1, 0);
          this.toast.success('Removed from wishlist');
          this.refreshCounts();
        },
        error: (err) => {
          this.error = err?.error?.msg || 'Failed to remove from wishlist';
          this.toast.error(this.error);
        }
      });
      return;
    }

    this.service.addToWishlist(p._id).subscribe({
      next: () => {
        this.wishlistIds.add(p._id);
        this.wishlistCount += 1;
        this.toast.success('Added to wishlist');
        this.refreshCounts();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to add to wishlist';
        this.toast.error(this.error);
      }
    });
  }

  addToCart(p: any) {
    if (this.isInCart(p)) {
      const id = this.cartMap.get(p._id);
      if (!id) {
        this.toast.error('Unable to remove from cart');
        return;
      }
      this.service.removeCartItem(id).subscribe({
        next: () => {
          this.cartIds.delete(p._id);
          this.cartMap.delete(p._id);
          this.cartCount = Math.max(this.cartCount - 1, 0);
          this.toast.success('Removed from cart');
          this.refreshCounts();
        },
        error: (err) => {
          this.error = err?.error?.msg || 'Failed to remove from cart';
          this.toast.error(this.error);
        }
      });
      return;
    }

    this.service.addToCart(p._id).subscribe({
      next: () => {
        this.cartIds.add(p._id);
        this.cartCount += 1;
        this.toast.success('Added to cart');
        this.refreshCounts();
      },
      error: (err) => {
        this.error = err?.error?.msg || 'Failed to add to cart';
        this.toast.error(this.error);
      }
    });
  }

  logout() {
    this.service.logout();
    location.href = '/customer/login';
  }
}
