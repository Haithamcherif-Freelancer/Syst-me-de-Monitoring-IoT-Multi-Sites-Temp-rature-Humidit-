import axios from 'axios';
import { getEnvConfig, setApiBaseUrl, setUseMockData } from '../config/env';
import {
  MOCK_ALERTS,
  MOCK_LOCATIONS,
  MOCK_STATS_BY_LOCATION,
  MOCK_USER_SESSION,
} from './mockData';

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token || null;
};

export const getAuthToken = () => authToken;

/**
 * Instance Axios partagée pour communiquer avec /backend-api.
 * La baseURL est résolue dynamiquement à chaque requête afin de supporter
 * le changement d'environnement (Émulateur, IP locale, Dev Tunnel) à chaud.
 */
export const apiClient = axios.create({
  baseURL: getEnvConfig().apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const { apiBaseUrl } = getEnvConfig();
  config.baseURL = apiBaseUrl;

  if (authToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${authToken}`;
  } else if (config.headers && config.headers.Authorization) {
    delete config.headers.Authorization;
  }

  return config;
});

/**
 * Résout une réponse mockée selon la méthode et le chemin demandé
 * lorsque le mode Mock Data est activé.
 */
const resolveMockResponse = (method, url, params) => {
  const normalizedMethod = method.toUpperCase();
  const cleanPath = url.split('?')[0];

  if (normalizedMethod === 'POST' && cleanPath === '/api/auth/login') {
    return MOCK_USER_SESSION;
  }
  if (normalizedMethod === 'GET' && cleanPath === '/api/locations') {
    return MOCK_LOCATIONS;
  }
  if (normalizedMethod === 'GET' && cleanPath.startsWith('/api/locations/')) {
    const id = Number(cleanPath.split('/').pop());
    return MOCK_LOCATIONS.find((loc) => loc.id === id) || MOCK_LOCATIONS[0];
  }
  if (normalizedMethod === 'GET' && cleanPath === '/api/readings/stats') {
    const locationId = Number(params?.locationId || 1);
    const period = params?.period || '24h';
    return (
      MOCK_STATS_BY_LOCATION[locationId]?.[period] ||
      MOCK_STATS_BY_LOCATION[1]['24h']
    );
  }
  if (normalizedMethod === 'GET' && cleanPath === '/api/alerts') {
    return MOCK_ALERTS;
  }
  if (normalizedMethod === 'POST' && cleanPath === '/api/devices/register-fcm-token') {
    return { message: 'FCM token registered (mock)' };
  }
  if (normalizedMethod === 'PUT' && cleanPath.endsWith('/mark-as-read')) {
    return { success: true };
  }

  return null;
};

/**
 * Wrapper unifié pour les appels API : bascule automatiquement sur les mocks
 * si `useMockData` est activé, sinon délègue à `apiClient`.
 */
export const apiRequest = async ({ method = 'GET', url, data, params }) => {
  const { useMockData } = getEnvConfig();

  if (useMockData) {
    const mockData = resolveMockResponse(method, url, params);
    if (mockData !== null) {
      return mockData;
    }
    throw new Error(`No mock handler configured for ${method.toUpperCase()} ${url}`);
  }

  const response = await apiClient.request({
    method,
    url,
    data,
    params,
  });
  return response.data;
};

export { setApiBaseUrl, setUseMockData, getEnvConfig };
