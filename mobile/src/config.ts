const trim = (url: string | undefined) => (url ?? '').trim().replace(/\/+$/, '');

/** Express API origin, e.g. https://your-api.onrender.com (set EXPO_PUBLIC_API_URL). */
export const API_URL = trim(process.env.EXPO_PUBLIC_API_URL) || 'http://10.0.2.2:5000';

/** Strapi origin for Practice mode. Empty means Practice is shown as unavailable. */
export const STRAPI_URL = trim(process.env.EXPO_PUBLIC_STRAPI_URL);
