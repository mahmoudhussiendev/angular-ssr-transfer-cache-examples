# Angular SSR — Duplicate API Calls: 4 Fixes

Minimal reproduction and fix for each scenario where Angular SSR fires duplicate API calls — once on the server, once on the client.

> Companion repo for: [How to Stop Duplicate API Calls in Angular SSR](https://mastercodecraft.com/angular-ssr-duplicate-api-calls/)
> Built by [Mahmoud Hussien](https://mastercodecraft.com/about/) · [MasterCodeCraft](https://mastercodecraft.com)

---

## Which fix do you need?

| Symptom | Fix |
|---|---|
| API fires twice on every page load | [Fix 1 — Enable hydration](#fix-1--enable-hydration) |
| GraphQL / POST requests still duplicate | [Fix 2 — Cache POST requests](#fix-2--cache-post-requests) |
| Authenticated requests duplicate | [Fix 3 — Handle auth headers](#fix-3--handle-authenticated-requests) |
| Works locally, duplicates in production | [Fix 4 — Map origin mismatch](#fix-4--map-origin-mismatch) |

---

## Why does this happen?

Angular SSR uses `HttpClient Transfer Cache` to replay server-fetched data on the client — skipping the second HTTP call. But the cache only works if:

1. Hydration is enabled (`provideClientHydration()`)
2. The request type is cached (GET by default, POST opt-in)
3. The request headers match between server and client
4. The server and client origins match

---

## Fix 1 — Enable Hydration

The most common cause. If `provideClientHydration()` is missing, the transfer cache never activates.

```typescript
// src/fix-1-basic-hydration/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import {
  provideClientHydration,
  withEventReplay
} from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch()),
  ],
};
```

**Checklist before moving to other fixes:**
- [ ] `provideClientHydration()` is in `app.config.ts`
- [ ] `provideHttpClient(withFetch())` is present (required for SSR)
- [ ] You are using `HttpClient`, not raw `fetch()`

---

## Fix 2 — Cache POST Requests

The transfer cache only covers GET requests by default. GraphQL and other POST-based APIs need an explicit opt-in.

```typescript
// src/fix-2-post-requests/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import {
  provideClientHydration,
  withHttpTransferCacheOptions
} from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(
      withHttpTransferCacheOptions({
        includePostRequests: true,
      })
    ),
    provideHttpClient(withFetch()),
  ],
};
```

---

## Fix 3 — Handle Authenticated Requests

Requests with `Authorization` headers are excluded from the transfer cache by default (security: you don't want server tokens replayed on the client). Handle them by stripping the auth header server-side, or by using an interceptor to re-attach it client-side.

```typescript
// src/fix-3-authenticated/app/auth.interceptor.ts
import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { isPlatformServer } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  // On the server: skip auth header so transfer cache can store the response
  if (isPlatformServer(platformId)) {
    const serverReq = req.clone({ headers: req.headers.delete('Authorization') });
    return next(serverReq);
  }

  // On the client: attach the real token
  const token = localStorage.getItem('token');
  if (token) {
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(authReq);
  }

  return next(req);
};
```

```typescript
// app.config.ts — wire up the interceptor
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth.interceptor';

provideHttpClient(withFetch(), withInterceptors([authInterceptor]))
```

---

## Fix 4 — Map Origin Mismatch

When your Angular app runs on `http://localhost:4000` (SSR server) but calls an API at `https://api.example.com`, the transfer cache key includes the full URL. If the client reconstructs a different URL (e.g., a relative path), the cache misses.

```typescript
// src/fix-4-origin-mismatch/app/app.config.server.ts
import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';
import { HTTP_TRANSFER_CACHE_ORIGIN_MAP } from '@angular/common/http';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    {
      provide: HTTP_TRANSFER_CACHE_ORIGIN_MAP,
      useValue: {
        // Map the server-side origin to what the client will use
        'http://localhost:3000': 'https://api.example.com',
      },
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
```

---

## Related posts on MasterCodeCraft

- [How to Set Up Hybrid Rendering in Angular 21](https://mastercodecraft.com/angular-hybrid-rendering-setup/)
- [Angular Hydration Mismatch — Causes and Fixes](https://mastercodecraft.com/angular-hydration-mismatch/)
- [Angular SSR vs Next.js](https://mastercodecraft.com/angular-ssr-vs-nextjs/)

---

## License

MIT
