import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const customerGuard: CanActivateFn = () => {
  const router = inject(Router);
  return localStorage.getItem('customerToken')
    ? true
    : router.parseUrl('/customer/login');
};
