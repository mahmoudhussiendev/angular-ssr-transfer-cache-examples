import { ApplicationConfig } from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';

/**
 * FIX 3 — Authenticated requests.
 *
 * Requests with Authorization headers are excluded from the transfer
 * cache by default (security: server tokens should not be replayed
 * in client-side HTML).
 *
 * Solution: strip the auth header server-side so the cache stores
 * the response, then re-attach the real client token via interceptor.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
  ],
};
