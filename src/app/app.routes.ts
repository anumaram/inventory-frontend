import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProductFormComponent } from './components/product-form/product-form.component';
import { CustomerLoginComponent } from './components/customer-login/customer-login.component';
import { CustomerRegisterComponent } from './components/customer-register/customer-register.component';
import { CustomerDashboardComponent } from './components/customer-dashboard/customer-dashboard.component';
import { CustomerOrdersComponent } from './components/customer-orders/customer-orders.component';
import { CustomerWishlistComponent } from './components/customer-wishlist/customer-wishlist.component';
import { CustomerCartComponent } from './components/customer-cart/customer-cart.component';
import { VendorOrdersComponent } from './components/vendor-orders/vendor-orders.component';
import { RouteRedirectComponent } from './components/route-redirect/route-redirect.component';
import { customerGuard } from './guards/customer-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'add', component: ProductFormComponent, canActivate: [authGuard] },

  { path: 'customer/login', component: CustomerLoginComponent },
  { path: 'customer/register', component: CustomerRegisterComponent },
  { path: 'customer/dashboard', component: CustomerDashboardComponent, canActivate: [customerGuard] },
  { path: 'customer/orders', component: CustomerOrdersComponent, canActivate: [customerGuard] },
  { path: 'customer/wishlist', component: CustomerWishlistComponent, canActivate: [customerGuard] },
  { path: 'customer/cart', component: CustomerCartComponent, canActivate: [customerGuard] },
  { path: 'vendor/orders', component: VendorOrdersComponent, canActivate: [authGuard] },
  { path: '**', component: RouteRedirectComponent }
];
