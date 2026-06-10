import { ApplicationConfig } from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';

/**
 * FIX 1 — The most common cause of duplicate API calls.
 *
 * Without provideClientHydration(), the HttpClient Transfer Cache
 * never activates. Every HTTP request fires once on the server,
 * then again on the client after hydration.
 *
 * Adding provideClientHydration() activates the transfer cache.
 * The server response is serialized into the HTML and replayed
 * on the client — no second HTTP request.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    provideClientHydration(withEventReplay()), // ← this is the fix
    provideHttpClient(withFetch()),            // ← withFetch() required for SSR
  ],
};
