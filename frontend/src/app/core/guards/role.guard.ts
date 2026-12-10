import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { UserRole } from '../models/auth.model';
import { map, catchError, of } from 'rxjs';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const allowed = (route.data?.['roles'] as UserRole[] | undefined) ?? [];

  if (allowed.length === 0) return true;

  const current = auth.currentUser();
  if (current) {
    return allowed.includes(current.role) ? true : router.createUrlTree(['/perfil']);
  }

  // If token exists but user not loaded yet, load profile then decide
  if (auth.getToken()) {
    return auth.loadProfile().pipe(
      map((user) => (allowed.includes(user.role) ? true : router.createUrlTree(['/perfil']))),
      catchError(() => of(router.createUrlTree(['/login']))),
    );
  }

  return router.createUrlTree(['/login']);
};
