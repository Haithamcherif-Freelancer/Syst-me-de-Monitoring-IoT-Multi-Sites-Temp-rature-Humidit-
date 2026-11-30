/**
 * Configuration centralisée de l'environnement Mobile.
 * Supporte :
 *  - Android Emulator : http://10.0.2.2:<port>
 *  - Téléphone physique (Wi-Fi local) : http://<IP_LOCALE>:<port>
 *  - Dev Tunnels HTTPS : https://<tunnel-id>.devtunnels.ms
 */

export const API_PRESETS = {
  ANDROID_EMULATOR: 'http://10.0.2.2:5000',
  LOCAL_WIFI_EXAMPLE: 'http://192.168.1.100:5000',
  DEV_TUNNEL_EXAMPLE: 'https://example-5000.uks1.devtunnels.ms',
};

const normalizeUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return API_PRESETS.ANDROID_EMULATOR;
  }
  return url.trim().replace(/\/+$/, '');
};

const parseBoolean = (value, fallback = false) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.trim().toLowerCase() === 'true';
  }
  return fallback;
};

let runtimeConfig = {
  apiBaseUrl: normalizeUrl(process.env.EXPO_PUBLIC_API_URL),
  useMockData: parseBoolean(process.env.EXPO_PUBLIC_USE_MOCK_DATA, false),
};

export const getEnvConfig = () => ({ ...runtimeConfig });

export const setApiBaseUrl = (url) => {
  runtimeConfig = {
    ...runtimeConfig,
    apiBaseUrl: normalizeUrl(url),
  };
  return runtimeConfig.apiBaseUrl;
};

export const setUseMockData = (enabled) => {
  runtimeConfig = {
    ...runtimeConfig,
    useMockData: Boolean(enabled),
  };
  return runtimeConfig.useMockData;
};

export const resetEnvConfig = () => {
  runtimeConfig = {
    apiBaseUrl: normalizeUrl(process.env.EXPO_PUBLIC_API_URL),
    useMockData: parseBoolean(process.env.EXPO_PUBLIC_USE_MOCK_DATA, false),
  };
};
