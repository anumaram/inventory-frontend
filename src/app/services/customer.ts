import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  constructor(private http: HttpClient) {}

  register(data: any) {
    return this.http.post('http://localhost:3000/customers/register', data);
  }

  login(data: any) {
    return this.http.post('http://localhost:3000/customers/login', data);
  }

  saveToken(token: string) {
    localStorage.setItem('customerToken', token);
  }

  getToken() {
    return localStorage.getItem('customerToken');
  }

  logout() {
    localStorage.removeItem('customerToken');
  }

  getHeaders() {
    const token = this.getToken();
    if (!token) {
      return {};
    }
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }

  getProducts(options?: { q?: string; page?: number; limit?: number }) {
    let params = new HttpParams().set('_ts', Date.now().toString());

    if (options?.q) {
      params = params.set('q', options.q.trim());
    }
    if (options?.page) {
      params = params.set('page', options.page.toString());
    }
    if (options?.limit) {
      params = params.set('limit', options.limit.toString());
    }

    return this.http.get('http://localhost:3000/products/public', { params });
  }

  buy(productId: string, qty: number) {
    return this.http.post(
      'http://localhost:3000/orders',
      { productId, qty },
      this.getHeaders()
    );
  }

  getOrders() {
    return this.http.get('http://localhost:3000/orders', this.getHeaders());
  }

  getWishlist() {
    return this.http.get('http://localhost:3000/wishlist', this.getHeaders());
  }

  addToWishlist(productId: string) {
    return this.http.post('http://localhost:3000/wishlist', { productId }, this.getHeaders());
  }

  removeWishlistItem(id: string) {
    return this.http.delete(`http://localhost:3000/wishlist/${id}`, this.getHeaders());
  }

  getCart() {
    return this.http.get('http://localhost:3000/cart', this.getHeaders());
  }

  addToCart(productId: string, qty?: number) {
    return this.http.post('http://localhost:3000/cart', { productId, qty }, this.getHeaders());
  }

  updateCartItem(id: string, qty: number) {
    return this.http.patch(`http://localhost:3000/cart/${id}`, { qty }, this.getHeaders());
  }

  removeCartItem(id: string) {
    return this.http.delete(`http://localhost:3000/cart/${id}`, this.getHeaders());
  }

  checkoutCart(items?: Array<{ productId: string; qty: number }>) {
    return this.http.post('http://localhost:3000/cart/checkout', { items }, this.getHeaders());
  }
}
