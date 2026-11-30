import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export async function registerFcmToken(fcmDeviceToken) {
  if (USE_MOCK) return { ok: true };
  const { data } = await api.post('/api/devices/register-fcm-token', { fcmDeviceToken });
  return data;
}
