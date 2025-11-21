// src/config/api.ts
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export function apiUrl(path: string) {
  // path like "/api/v1/auth/login"
  return `${API_BASE_URL}${path}`;
}
