import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private http: HttpClient) {}

  getHeaders() {
    const token = localStorage.getItem('token');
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

    const requestOptions = { ...this.getHeaders(), params };
    return this.http.get('http://localhost:3000/products', requestOptions);
  }

  addProduct(data: any) {
    return this.http.post('http://localhost:3000/products', data, this.getHeaders());
  }

  deleteProduct(id: string) {
    return this.http.delete(`http://localhost:3000/products/${id}`, this.getHeaders());
  }

  getVendorOrders() {
    return this.http.get('http://localhost:3000/orders/vendor', this.getHeaders());
  }
}
