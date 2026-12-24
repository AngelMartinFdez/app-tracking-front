import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const profileRequiredGuard: CanActivateFn = () => {
  const router = inject(Router);
  return localStorage.getItem('selectedProfile') ? true : router.createUrlTree(['/perfil']);
};
