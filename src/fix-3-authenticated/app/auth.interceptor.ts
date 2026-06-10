import { HttpInterceptorFn } from '@angular/common/http';
import { isPlatformServer } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';

/**
 * Auth interceptor that handles the server/client difference:
 *
 * Server: strip Authorization header so the transfer cache can store
 *         the response (cached responses must not contain server tokens)
 *
 * Client: attach the real token from localStorage so authenticated
 *         requests work normally after hydration
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  if (isPlatformServer(platformId)) {
    // Strip auth header on server — enables transfer cache to store response
    const serverReq = req.clone({
      headers: req.headers.delete('Authorization'),
    });
    return next(serverReq);
  }

  // Re-attach real token on client
  const token = localStorage.getItem('token');
  if (token) {
    return next(
      req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`),
      })
    );
  }

  return next(req);
};
