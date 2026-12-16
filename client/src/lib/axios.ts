import axios from 'axios';

// '/api' is proxied to the backend by next.config.mjs (BACKEND_URL), so the browser only ever
// talks to the Next.js origin and the auth cookie stays first-party in production too.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
