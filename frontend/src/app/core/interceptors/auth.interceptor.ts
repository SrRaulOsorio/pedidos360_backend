import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();

  const isAuthEndpoint = req.url.includes('/auth/login');
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        const wasLoggedIn = !!auth.getToken();
        auth.logout(false);
        if (isAuthEndpoint && !wasLoggedIn) {
          // login fallido: el componente muestra el error
        } else {
          auth.setSessionMessage('Tu sesión expiró o no es válida. Inicia sesión nuevamente.');
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    }),
  );
};
