import {
  API_PRESETS,
  getEnvConfig,
  resetEnvConfig,
  setApiBaseUrl,
  setUseMockData,
} from '../src/config/env';
import {
  apiClient,
  apiRequest,
  getAuthToken,
  setAuthToken,
} from '../src/services/apiClient';
import { MOCK_LOCATIONS, MOCK_USER_SESSION } from '../src/services/mockData';

describe('apiClient & env configuration', () => {
  beforeEach(() => {
    resetEnvConfig();
    setAuthToken(null);
  });

  test('defaults to Android Emulator base URL and live mode', () => {
    const config = getEnvConfig();
    expect(config.apiBaseUrl).toBe(API_PRESETS.ANDROID_EMULATOR);
    expect(config.useMockData).toBe(false);
  });

  test('supports updating API URL for local Wi-Fi IP or Dev Tunnel HTTPS and trims trailing slashes', () => {
    setApiBaseUrl('https://abc-5000.uks1.devtunnels.ms/');
    expect(getEnvConfig().apiBaseUrl).toBe('https://abc-5000.uks1.devtunnels.ms');

    setApiBaseUrl('http://192.168.1.42:5000///');
    expect(getEnvConfig().apiBaseUrl).toBe('http://192.168.1.42:5000');
  });

  test('injects Authorization Bearer token and dynamic baseURL via request interceptor', async () => {
    setApiBaseUrl('https://tunnel.devtunnels.ms');
    setAuthToken('jwt-test-token-123');
    expect(getAuthToken()).toBe('jwt-test-token-123');

    const requestHandler = apiClient.interceptors.request.handlers[0].fulfilled;
    const processed = await requestHandler({ headers: {} });

    expect(processed.baseURL).toBe('https://tunnel.devtunnels.ms');
    expect(processed.headers.Authorization).toBe('Bearer jwt-test-token-123');
  });

  test('removes Authorization header when token is cleared', async () => {
    setAuthToken('jwt-test-token-123');
    setAuthToken(null);

    const requestHandler = apiClient.interceptors.request.handlers[0].fulfilled;
    const processed = await requestHandler({
      headers: { Authorization: 'Bearer stale' },
    });

    expect(processed.headers.Authorization).toBeUndefined();
  });

  test('returns mock data when Mock Data mode is enabled', async () => {
    setUseMockData(true);

    const locations = await apiRequest({ method: 'GET', url: '/api/locations' });
    expect(locations).toEqual(MOCK_LOCATIONS);

    const login = await apiRequest({
      method: 'POST',
      url: '/api/auth/login',
      data: { email: 'a@b.com', password: 'secret' },
    });
    expect(login).toEqual(MOCK_USER_SESSION);
  });
});
