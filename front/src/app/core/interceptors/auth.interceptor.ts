import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessionService } from '../services/session.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const router = inject(Router);
  const token = session.token();
  let cloned = req.clone({ withCredentials: true });
  if (token) {
    cloned = req.clone({ withCredentials: true, setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(cloned).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        session.clear();
        router.navigate(['/']);
      }
      return throwError(() => err);
    }),
  );
};
