import axios from 'axios';
import { ERRORS } from '../utils/constants';

// ─── Instance Axios centralisée ───────────────────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
});

// ── Intercepteur requête : injecte le Bearer token ────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Intercepteur réponse : gère les 401 (session expirée) ─────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Nettoie la session et redirige vers /login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return Promise.reject(new Error(ERRORS.AUTH));
    }
    // Erreur réseau (pas de réponse)
    if (!error.response) {
      return Promise.reject(new Error(ERRORS.NETWORK));
    }
    return Promise.reject(error);
  }
);

export default api;
