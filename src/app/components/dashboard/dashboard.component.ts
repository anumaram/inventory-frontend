import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ProductService } from '../../services/product';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule, RouterModule, FormsModule, AppCurrencyPipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {

  products: any[] = [];
  loading = false;
  error = '';
  search = '';
  page = 1;
  pageSize = 5;
  total = 0;
  totalPages = 1;
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(private service: ProductService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.search$
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((term) => {
        this.search = term;
        this.page = 1;
        this.load();
      });
    this.load();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.search$.complete();
  }

  load() {
    this.loading = true;
    this.error = '';

    const safety = setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.error = 'Server is not responding. Please try again.';
        this.cdr.detectChanges();
      }
    }, 8000);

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
        this.loading = false;
        clearTimeout(safety);
        this.cdr.detectChanges();
      },
      error: (err) => {
        clearTimeout(safety);
        this.error = err?.error?.msg || 'Failed to load products';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  delete(id: string) {
    this.service.deleteProduct(id).subscribe(() => this.load());
  }

  onSearchChange(value: string) {
    this.search$.next(value || '');
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages || page === this.page) {
      return;
    }
    this.page = page;
    this.load();
  }

  logout() {
    localStorage.removeItem('token');
    location.href = '/login';
  }
}
