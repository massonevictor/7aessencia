export const TOKEN_KEY = '7a-essencia-token';

const DEFAULT_API_URL = import.meta.env.DEV
  ? 'http://localhost:3001/api'
  : '/api';

export const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || DEFAULT_API_URL;
