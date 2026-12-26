import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, timeout, throwError } from 'rxjs';
import { ApiErrorService } from './api-error.service';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const apiError = inject(ApiErrorService);
  return next(request).pipe(
    timeout(90_000),
    catchError((error: unknown) => {
      const httpError = error as HttpErrorResponse;
      if (
        !request.url.includes('/feedback') &&
        !request.url.includes('/actuator/health') &&
        !request.url.endsWith('/perfil') &&
        !request.url.endsWith('/perfiles')
      ) {
        apiError.error.next({
          status: httpError.status ?? 0,
          message: httpError.error?.detail ?? httpError.message ?? 'La solicitud tardó demasiado',
          url: request.url,
        });
      }
      return throwError(() => error);
    }),
  );
};
