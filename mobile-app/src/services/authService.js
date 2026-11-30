import { apiRequest } from './apiClient';

/**
 * Authentifie un utilisateur (Admin ou User).
 * Contrat: POST /api/auth/login -> { email, password } => { token, email, role, userId }
 */
export const loginRequest = async (email, password) => {
  return apiRequest({
    method: 'POST',
    url: '/api/auth/login',
    data: { email, password },
  });
};

/**
 * Inscrit un nouvel utilisateur avec le rôle "User".
 * Contrat: POST /api/auth/register -> { email, userName, password }
 */
export const registerRequest = async (email, userName, password) => {
  return apiRequest({
    method: 'POST',
    url: '/api/auth/register',
    data: { email, userName, password },
  });
};
