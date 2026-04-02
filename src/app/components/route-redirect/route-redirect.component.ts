import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-route-redirect',
  template: ''
})
export class RouteRedirectComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit() {
    const vendorToken = localStorage.getItem('token');
    const customerToken = localStorage.getItem('customerToken');

    if (vendorToken) {
      this.router.navigate(['/dashboard']);
      return;
    }

    if (customerToken) {
      this.router.navigate(['/customer/dashboard']);
      return;
    }

    this.router.navigate(['/login']);
  }
}
