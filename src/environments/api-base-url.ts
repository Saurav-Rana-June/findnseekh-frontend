/**
 * API base URL for the Angular app (browser, `ng serve`, static hosting).
 * Must be a **public** HTTPS endpoint — browsers cannot resolve `*.railway.internal`.
 *
 * When the backend’s Railway public domain is ready (Settings → Networking → Generate Domain),
 * replace this with `https://<your-service>.up.railway.app/api/v1`.
 */
export const PUBLIC_API_BASE_URL = 'https://findnseekh-backend-1.onrender.com/api/v1';

/**
 * Private Railway hostname for service-to-service calls in the same Railway project only.
 * Not for use in `environment.apiBaseUrl`.
 */
export const RAILWAY_INTERNAL_API_BASE_URL =
  'http://findnseekh-backend.railway.internal/api/v1';