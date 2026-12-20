import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiErrorService } from './api-error.service';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const apiError = inject(ApiErrorService);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!request.url.includes('/feedback')) {
        apiError.error.next({
          status: error.status,
          message: error.error?.detail ?? error.message,
          url: request.url,
        });
      }
      return throwError(() => error);
    }),
  );
};
