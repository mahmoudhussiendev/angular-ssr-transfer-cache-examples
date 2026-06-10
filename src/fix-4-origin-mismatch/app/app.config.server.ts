import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { HTTP_TRANSFER_CACHE_ORIGIN_MAP } from '@angular/common/http';

/**
 * FIX 4 — Origin mismatch between server and client.
 *
 * The transfer cache key includes the full request URL. If the SSR
 * server calls your API at http://localhost:3000 (internal network)
 * but the client reconstructs the URL as https://api.example.com,
 * the cache key doesn't match → cache miss → duplicate call.
 *
 * HTTP_TRANSFER_CACHE_ORIGIN_MAP maps the server-side origin to
 * the client-side origin so the keys align.
 */

// Import your base appConfig from app.config.ts
import { appConfig } from './app.config';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    {
      provide: HTTP_TRANSFER_CACHE_ORIGIN_MAP,
      useValue: {
        // 'server-side origin': 'client-side origin'
        'http://localhost:3000': 'https://api.example.com',
        // Add more mappings if you have multiple APIs
      },
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
