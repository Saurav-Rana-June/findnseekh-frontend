import { PUBLIC_API_BASE_URL } from './api-base-url';
import { type AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  apiBaseUrl: PUBLIC_API_BASE_URL,
  apiTimeoutMs: 30_000,
  appName: 'Findnseekh',
  prototypeMode: false,
  prototypeUserRole: null,
};
