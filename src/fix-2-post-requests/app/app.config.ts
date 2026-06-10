import { ApplicationConfig } from '@angular/core';
import {
  provideClientHydration,
  withHttpTransferCacheOptions,
} from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';

/**
 * FIX 2 — GraphQL and other POST-based APIs.
 *
 * The transfer cache only covers GET requests by default.
 * POST requests (GraphQL, REST mutations used as queries) are excluded
 * for safety — POST requests can have side effects.
 *
 * If your GraphQL queries are idempotent (read-only), opt in explicitly:
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    provideClientHydration(
      withHttpTransferCacheOptions({
        includePostRequests: true, // ← include POST in transfer cache
      })
    ),
    provideHttpClient(withFetch()),
  ],
};
