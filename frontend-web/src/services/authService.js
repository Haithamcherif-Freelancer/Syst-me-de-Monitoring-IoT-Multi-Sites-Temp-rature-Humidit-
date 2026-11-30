import api from './api';
import { ROLES } from '../utils/constants';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

/**
 * Authentifie un utilisateur via email + mot de passe.
 * En mode mock : admin@iot.fr -> rôle Admin, tout autre email -> rôle User.
 * @returns {Promise<{ token: string, email: string, role: string, userId: string }>}
 */
export async function login(email, password) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 400));
    const isAdmin = email.trim().toLowerCase() === 'admin@iot.fr';
    return {
      token: 'mock-jwt-token-' + Date.now(),
      email: email.trim(),
      role: isAdmin ? ROLES.ADMIN : ROLES.USER,
      userId: isAdmin ? 'user-1' : 'user-2',
    };
  }
  const { data } = await api.post('/api/auth/login', { email, password });
  return data;
}

/**
 * Crée un nouveau compte avec le rôle "User".
 */
export async function register(email, userName, password) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 400));
    return { message: 'Compte créé avec succès (mock).' };
  }
  const { data } = await api.post('/api/auth/register', { email, userName, password });
  return data;
}
