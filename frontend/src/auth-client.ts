import { createAuthClient } from 'better-auth/react';

export const apiBaseURL = import.meta.env.DEV
  ? 'http://localhost:3000'
  : window.location.origin;

export const authClient = createAuthClient({
  baseURL: apiBaseURL,
});
